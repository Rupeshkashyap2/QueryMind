"""Creates the login settings. Run:  python -m app.security.make_password"""

import getpass
import secrets
import sys

from app.security.auth import hash_password


def main():
    password = getpass.getpass("New QueryMind password (nothing shows while you type): ")
    if len(password) < 10:
        sys.exit("Use at least 10 characters.")
    if password != getpass.getpass("Type it again: "):
        sys.exit("The passwords do not match.")
    print("\nAdd these lines to backend/.env:\n")
    print("AUTH_USERNAME=admin")
    print(f"AUTH_PASSWORD_HASH={hash_password(password)}")
    print(f"AUTH_SECRET={secrets.token_hex(32)}")


if __name__ == "__main__":
    main()
