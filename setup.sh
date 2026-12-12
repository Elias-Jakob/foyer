#!/bin/bash
set -e

SETUP_FLAG=".setup-complete"
SKIP_IF_SETUP=0

case "${1:-}" in
	"") ;;
	--if-needed) SKIP_IF_SETUP=1 ;;
	*)
		echo "Usage: $0 [--if-needed]" >&2
		exit 2
		;;
esac

if [ -e "$SETUP_FLAG" ]; then
	if [ "$SKIP_IF_SETUP" -eq 1 ]; then
		printf '\033[0;33mSetup already completed; skipping setup.\033[0m\n'
		exit 0
	fi

	read -r -p $'\033[0;33mSetup already exists. Overwrite configuration and reset the Compose environment? \033[0;31mThis permanently deletes database, avatar, and dependency volumes and may invalidate sessions or OAuth tokens.\033[0m\033[0;33m [y/N] \033[0m' confirm
	case "$confirm" in
		[yY]|[yY][eE][sS]) rm -f "$SETUP_FLAG" ;;
		*)
			printf '\033[0;33mSetup unchanged.\033[0m\n'
			exit 0
			;;
	esac
fi

ENV_EXAMPLE_ROOT="./.env.example"
ENV_EXAMPLE_WEB="./web/.env.example"
SECRET_DIR="./secrets"

# Prints the value of a secrets/<name>.txt file, or exits if it still holds the placeholder.
default_from_file() {
	local name=$1
	local file="$SECRET_DIR/$name.txt"

	if [ ! -f "$file" ] || [ "$(cat "$file")" = "Remove_this_line_and_enter_the_$name" ]; then
		printf '\033[0;31mEnter a value or change the %s in %s!\033[0m\n' "$name" "$file" >&2
		exit 1
	fi
	printf 'Using %s as input\n\n' "$file" >&2
	cat "$file"
}

# ask <var> <prompt> <secrets file name> [silent]: reads a value, falls back to the secrets file.
ask() {
	local var=$1 prompt=$2 name=$3 silent=${4:-} value
	if [ -n "$silent" ]; then
		read -r -s -p "$prompt" value
		echo
	else
		read -r -p "$prompt" value
	fi
	if [ -z "$value" ]; then
		value="$(default_from_file "$name")"
	fi
	printf -v "$var" '%s' "$value"
}

# replace <file> <placeholder> <value>: replaces the placeholder literally (first match per line).
# Unlike `sed -i`, this works the same on macOS and Linux, and values may contain / & or \.
replace() {
	local file=$1 tmp
	tmp="$(mktemp)"
	PLACEHOLDER=$2 VALUE=$3 awk '{
		i = index($0, ENVIRON["PLACEHOLDER"])
		if (i) $0 = substr($0, 1, i - 1) ENVIRON["VALUE"] substr($0, i + length(ENVIRON["PLACEHOLDER"]))
		print
	}' "$file" > "$tmp"
	cat "$tmp" > "$file"
	rm -f "$tmp"
}

printf '\033[1mPostgres Credentials\033[0m\n'
echo "Keep input empty to use default value from the secrets directory"
ask db_user "Enter Database username: " db_user
ask db_pass "Enter Database password: " db_pass silent
ask db_name "Enter Database name: " db_name

printf '\033[1mAdmin Credentials\033[0m\n'
echo "Keep input empty to use default value from the secrets directory"
ask admin_name "Enter Admin name: " admin_name
ask admin_mail "Enter Admin email: " admin_mail
ask admin_pass "Enter Admin password: " admin_pass silent

cp "$ENV_EXAMPLE_ROOT" .env
cp "$ENV_EXAMPLE_WEB" web/.env
# Both files hold secrets
chmod 600 .env web/.env

# Same credentials for the user and the game database
replace .env your_db_user_here "$db_user"
replace .env your_db_pass_here "$db_pass"
replace .env your_db_name_here "$db_name"
replace .env your_admin_name_here "$admin_name"
replace .env your_admin_mail_here "$admin_mail"
replace .env your_admin_pass_here "$admin_pass"
replace .env "#id -u" "$(id -u)"
replace .env "#id -g" "$(id -g)"

# Secrets shared between .env and web/.env (all at least 32 characters)
for placeholder in your_session_password_here your_token_secret_here \
	your_user_token_secret_here your_game_token_secret_here; do
	key="$(openssl rand -hex 32)"
	replace .env "$placeholder" "$key"
	replace web/.env "$placeholder" "$key"
done

# Goes into the Redis URL, so hex only
replace .env your_redis_password_here "$(openssl rand -hex 32)"
# 32-byte random key, base64 encoded (see .env.example)
replace .env your_oauth_token_here "$(openssl rand -base64 32)"

# Reset volumes for default, dev, and test services.
docker compose --profile dev --profile test down --volumes --remove-orphans
make clean-cache # throwing away possibly outdated node dependencies
docker compose --profile dev build web-dev user-dev game-dev

make init-db

# npm ci for every service
for dir in web services/user services/game packages/sim; do
	(cd "$dir" && npm ci) || exit
done

touch "$SETUP_FLAG"
