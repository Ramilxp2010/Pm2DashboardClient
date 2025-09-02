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

        if (this.isErrorLog(logLine)) {
            div.style.color = "red";
        }

        container.appendChild(div);

        // удаляем старые строки, если превысили лимит
        while (container.childNodes.length > this.maxLines) {
            container.removeChild(container.firstChild);
        }
    },

    resetLogs: function (appName, logs, searchQuery) {
        let container = document.getElementById("log-container-" + appName);
        if (!container) return;
        container.innerHTML = "";
        let regex = new RegExp("(" + searchQuery + ")", "gi");
        let start = Math.max(0, logs.length - this.maxLines); // берём последние N
        for (let i = start; i < logs.length; i++) {
            let l = logs[i];
            let div = document.createElement("div");
            div.textContent = `${l.data}`;

            let text = div.textContent;
            if (searchQuery && regex.test(text)) {
                div.innerHTML = text.replace(regex, "<span style='background:yellow'>$1</span>");
            } else {
                div.innerHTML = text;
            }

            if (this.isErrorLog(l.data)) {
                div.style.color = "red";
            }

            container.appendChild(div);
        }
    },

    isErrorLog: function (line) {
        // шаблон: [ВРЕМЯ ERR]
        return /^\[\d{2}:\d{2}:\d{2}\.\d{3}\s+ERR\]/.test(line);
    },

    scrollToBottom: function (appName) {
        let container = document.getElementById("log-container-" + appName);
        if (container) container.scrollTop = container.scrollHeight;
    }
};
