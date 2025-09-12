const http = require("http");
const WebSocket = require("ws");
const pm2 = require("pm2");

const PORT = 3000;

function debugLog(...args) { console.log("[DEBUG]", ...args); }

const server = http.createServer((req, res) => {
  res.writeHead(200, { "Content-Type": "text/plain" });
  res.end("PM2 WebSocket Server");
});

const wss = new WebSocket.Server({ server });

pm2.connect(err => {
  if (err) {
    console.error("PM2 connect error:", err);
    process.exit(1);
  }

  debugLog("PM2 connected ✅");

  wss.on("connection", ws => {
    debugLog("WebSocket client connected");

    // Отправка списка приложений при подключении
    pm2.list((err, list) => {
      if (err) {
        ws.send(JSON.stringify({ type: "error", message: err.message }));
        return;
      }
      Promise.all(list.map(app => new Promise(resolve => {
        pm2.describe(app.name, (err, desc) => {
          if (err) return resolve(null);
          resolve({
            name: app.name,
            pid: app.pid,
            status: app.pm2_env.status,
            uptime: app.pm2_env.pm_uptime ? Math.floor((Date.now() - app.pm2_env.pm_uptime) / 1000) : 0,
            cpu: desc[0]?.monit?.cpu || 0,
            memory: desc[0]?.monit?.memory ? (desc[0].monit.memory / 1024 / 1024).toFixed(2) : 0,
            version: app.pm2_env.version || "n/a",
            restarts: app.pm2_env.restart_time || 0,
            unstableRestarts: app.pm2_env.unstable_restarts || 0
          });
        });
      }))).then(apps => {
        ws.send(JSON.stringify({ type: "appList", data: apps.filter(app => app) }));
      });
    });

    // Обработка сообщений от клиента
    ws.on("message", message => {
      try {
        const msg = JSON.parse(message);
        if (msg.type === "getAppList") {
          pm2.list((err, list) => {
            if (err) {
              ws.send(JSON.stringify({ type: "error", message: err.message }));
              return;
            }
            Promise.all(list.map(app => new Promise(resolve => {
              pm2.describe(app.name, (err, desc) => {
                if (err) return resolve(null);
                resolve({
                  name: app.name,
                  pid: app.pid,
                  status: app.pm2_env.status,
                  uptime: app.pm2_env.pm_uptime ? Math.floor((Date.now() - app.pm2_env.pm_uptime) / 1000) : 0,
                  cpu: desc[0]?.monit?.cpu || 0,
                  memory: desc[0]?.monit?.memory ? (desc[0].monit.memory / 1024 / 1024).toFixed(2) : 0,
                  version: app.pm2_env.version || "n/a",
                  restarts: app.pm2_env.restart_time || 0,
                  unstableRestarts: app.pm2_env.unstable_restarts || 0
                });
              });
            }))).then(apps => {
              ws.send(JSON.stringify({ type: "appList", data: apps.filter(app => app) }));
            });
          });
        } else if (msg.type === "command") {
          const { action, appName } = msg;
          const safeName = decodeURIComponent(appName);
          if (["start", "stop", "restart"].includes(action)) {
            pm2[action](safeName, err => {
              ws.send(JSON.stringify({
                type: "commandResponse",
                action,
                appName: safeName,
                success: !err,
                message: err ? err.message : `${action} successful`
              }));
            });
          } else {
            ws.send(JSON.stringify({ type: "error", message: "Invalid action" }));
          }
        }
      } catch (e) {
        ws.send(JSON.stringify({ type: "error", message: e.message }));
      }
    });
  });

  // Логи и статусы через PM2 bus
  pm2.launchBus((err, bus) => {
    if (err) {
      console.error("PM2 bus error:", err);
      process.exit(1);
    }
    debugLog("PM2 Bus connected ✅");

    bus.on("log:out", packet => {
			
			const packetData = packet.data.toString("utf-8"); 
      const msg = {
        type: "log",
        appName: encodeURIComponent(packet.process.name || "unknown"),
        logType: "out",
        data: packetData,
        timestamp: new Date().toISOString()
      };
      wss.clients.forEach(client => {
        if (client.readyState === WebSocket.OPEN) client.send(JSON.stringify(msg));
      });
    });

    bus.on("log:err", packet => {
      const msg = {
        type: "log",
        appName: encodeURIComponent(packet.process.name || "unknown"),
        logType: "err",
        data: packet.data,
        timestamp: new Date().toISOString()
      };
      wss.clients.forEach(client => {
        if (client.readyState === WebSocket.OPEN) client.send(JSON.stringify(msg));
      });
    });

    bus.on("process:event", packet => {
      const msg = {
        type: "status",
        appName: encodeURIComponent(packet.process.name || "unknown"),
        newStatus: packet.event
      };
      wss.clients.forEach(client => {
        if (client.readyState === WebSocket.OPEN) client.send(JSON.stringify(msg));
      });
    });
  });
});

server.listen(PORT, () => console.log(`PM2 WebSocket Server Live: http://localhost:${PORT}`));