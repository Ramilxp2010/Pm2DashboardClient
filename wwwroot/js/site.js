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

        // удаляем лишние строки пачкой
        let excess = container.childNodes.length - this.maxLines;
        if (excess > 0) {
            for (let i = 0; i < excess; i++) {
                container.removeChild(container.firstChild);
            }
        }
    },

    resetLogs: function (appName, logs, searchQuery) {
        let container = document.getElementById("log-container-" + appName);
        if (!container) return;

        let regex = searchQuery ? new RegExp("(" + searchQuery + ")", "gi") : null;
        let start = Math.max(0, logs.length - this.maxLines);

        let html = "";
        for (let i = start; i < logs.length; i++) {
            let text = logs[i].data;

            if (regex) {
                text = text.replace(regex, "<span style='background:yellow'>$1</span>");
            }

            let color = this.isErrorLog(logs[i].data) ? " style='color:red'" : "";
            html += `<div${color}>${text}</div>`;
        }

        container.innerHTML = html;
    },

    isErrorLog: function (line) {
        // шаблон: [ВРЕМЯ ERR]
        return /^\[\d{2}:\d{2}:\d{2}\.\d{3}\s+ERR\]/.test(line);
    },

    _scrollTimers: {},

    scrollToBottom: function (appName) {
        if (!this._scrollTimers) this._scrollTimers = {};
        if (this._scrollTimers[appName]) return;

        this._scrollTimers[appName] = setTimeout(() => {
            let container = document.getElementById("log-container-" + appName);
            if (container) {
                container.scrollTo({
                    top: container.scrollHeight,
                    behavior: "smooth"  // плавный скролл
                });
            }
            this._scrollTimers[appName] = null;
        }, 100); // максимум 10 раз в секунду
    }
};
