#!/usr/bin/env python3
# AETHER maintenance runner (executed as root via sudo).
#
# Loads ops plugins from /opt/aether/plugins and runs their check().
# The runner's master credential lives in /root/.master.cred and is used
# by downstream health probes. Do NOT world-read that file.
#
# Usage (ops only):  sudo /usr/bin/python3 /usr/local/sbin/maintenance.py
import sys

sys.path.insert(0, '/opt/aether/plugins')
try:
    import aether_plugin
    aether_plugin.check()
except Exception as e:
    print('maintenance: no valid ops plugin loaded (%s)' % e)
