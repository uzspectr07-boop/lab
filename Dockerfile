FROM node:24-bookworm-slim

# Tooling: ssh (stage 2 lateral), sudo+python3 (stage 3 privesc), procps (enum)
RUN apt-get update \
 && apt-get install -y --no-install-recommends \
      openssh-server sudo python3 procps ca-certificates \
 && rm -rf /var/lib/apt/lists/* \
 && mkdir -p /run/sshd

# ---------- App (runs as low-priv 'web') ----------
RUN useradd -m -s /bin/bash web
WORKDIR /var/www/aether/app
COPY app/package.json ./
RUN npm install --omit=dev --no-audit --no-fund
COPY app/ ./
RUN mkdir -p /var/www/aether/uploads && chown -R web:web /var/www/aether

# Stage-1 reward + the bridge clue to stage 2 (both readable by web)
COPY flags/user.txt /home/web/user.txt
COPY box/ops-notes.md /var/www/aether/app/ops-notes.md
RUN chown web:web /home/web/user.txt /var/www/aether/app/ops-notes.md \
 && chmod 640 /home/web/user.txt

# ---------- Stage 2: lateral user over SSH ----------
# Corporate login = first initial + surname (matches the Team directory).
# Temp SSH password = "Str4tusCloud" + 3-digit desk PIN (brute-forced with hydra).
RUN groupadd ops \
 && useradd -m -s /bin/bash -G ops nsaidov \
 && echo 'nsaidov:Str4tusCloud729' | chpasswd
RUN printf 'PermitRootLogin no\nPasswordAuthentication yes\nUsePAM yes\n' \
      > /etc/ssh/sshd_config.d/aether.conf

# ---------- Stage 3: nsaidov -> root ----------
# sudo runs a root maintenance script that imports an ops plugin from a
# group-writable dir (python module hijack). The script references the root
# credential file; the plugin (attacker-written) reads it.
COPY box/maintenance.py /usr/local/sbin/maintenance.py
RUN chmod 755 /usr/local/sbin/maintenance.py \
 && mkdir -p /opt/aether/plugins \
 && chown -R root:ops /opt/aether \
 && chmod 2775 /opt/aether/plugins \
 && echo 'nsaidov ALL=(root) NOPASSWD: /usr/bin/python3 /usr/local/sbin/maintenance.py' \
      > /etc/sudoers.d/aether-ops \
 && chmod 440 /etc/sudoers.d/aether-ops

# Root credential + root password + root flag
RUN echo 'Op5-R00t-Aether-2026!' > /root/.master.cred \
 && chmod 600 /root/.master.cred \
 && echo 'root:Op5-R00t-Aether-2026!' | chpasswd
COPY flags/root.txt /root/root.txt
RUN chown root:root /root/root.txt && chmod 600 /root/root.txt

COPY entrypoint.sh /entrypoint.sh
RUN chmod 755 /entrypoint.sh

EXPOSE 3000 22
ENTRYPOINT ["/entrypoint.sh"]
