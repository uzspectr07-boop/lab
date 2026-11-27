#!/bin/bash
set -e

# Stage 2 surface: SSH daemon (lateral movement target).
/usr/sbin/sshd

# Drop privileges: run the Node app as the unprivileged 'web' user.
cd /var/www/aether/app
exec su web -c "node server.js"
