module.exports = {
  apps: [
  {
    "name": "app_undangan",
    "cwd": "/www/sites/hosting_clients/undangan",
    "max_memory_restart": "512M",
    "autorestart": true,
    "out_file": "/www/sites/hosting_clients/undangan/.app.log",
    "error_file": "/www/sites/hosting_clients/undangan/.app.log",
    "merge_logs": true,
    "env": {
      "NODE_VERSION": "20.20.2",
      "HOSTNAME": "0.0.0.0",
      "YARN_VERSION": "1.22.22",
      "HOME": "/root",
      "PATH": "/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin",
      "AGENT_PORT": "4700",
      "PWD": "/agent",
      "NODE_ENV": "production",
      "PORT": "3315",
      "HOST": "0.0.0.0"
    },
    "script": "npm",
    "args": [
      "run",
      "start"
    ]
  }
]
};
