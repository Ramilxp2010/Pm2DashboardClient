window.scrollToBottom = (element) => {
    if (element) {
        element.scrollTop = element.scrollHeight;
    }
};

window.logViewer = {
    maxLines: 2000, // ограничение строк на контейнер

    appendLog: function (appName, logLine) {
        let container = document.getElementById("log-container-" + appName);
        if (!container) return;

        let div = document.createElement("div");
        div.textContent = logLine;
        container.appendChild(div);

        // удаляем старые строки, если превысили лимит
        while (container.childNodes.length > this.maxLines) {
            container.removeChild(container.firstChild);
        }
    },

    resetLogs: function (appName, logs) {
        let container = document.getElementById("log-container-" + appName);
        if (!container) return;
        container.innerHTML = "";

        let start = Math.max(0, logs.length - this.maxLines); // берём последние N
        for (let i = start; i < logs.length; i++) {
            let l = logs[i];
            let div = document.createElement("div");
            div.textContent = `${l.data}`;
            if (l.logType === "err") {
                div.style.color = "red";
            }
            container.appendChild(div);
        }
    },

    scrollToBottom: function (appName) {
        let container = document.getElementById("log-container-" + appName);
        if (container) container.scrollTop = container.scrollHeight;
    }
};
