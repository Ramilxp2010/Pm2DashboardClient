window.logViewer = {
    logsByApp: {},  
    searchQueryByApp: {},  
    maxLogHistory: 2000,  
    maxLines: 500,  

    appendLog: function (appName, logLine) {
        let container = document.getElementById("log-container-" + appName);
        if (!container) return;

        if (!this.logsByApp[appName]) this.logsByApp[appName] = [];
        this.logsByApp[appName].push(logLine);

        if (this.logsByApp[appName].length > this.maxLogHistory) {
            this.logsByApp[appName].shift();
        }

        let currentQuery = this.searchQueryByApp[appName] || "";
        if (!currentQuery || logLine.toLowerCase().includes(currentQuery.toLowerCase())) {
            let div = document.createElement("div");
            div.classList.add("log-line"); 
            let text = logLine;
            if (currentQuery) {
                let escapedQuery = currentQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                let regex = new RegExp("(" + escapedQuery + ")", "gi");
                text = text.replace(regex, "<span style='background:yellow'>$1</span>");
            }
            div.innerHTML = text;
            if (this.isErrorLog(logLine)) {
                div.style.color = "red";
            }

            div.addEventListener("click", () => {
                div.classList.toggle("selected");
            });

            container.appendChild(div);

            let excess = container.childNodes.length - this.maxLines;
            if (excess > 0) {
                for (let i = 0; i < excess; i++) {
                    container.removeChild(container.firstChild);
                }
            }
        }
    },

    resetLogs: function (appName, searchQuery) {
        let container = document.getElementById("log-container-" + appName);
        if (!container) return;

        this.searchQueryByApp[appName] = searchQuery;

        let logs = this.logsByApp[appName] || [];
        let filtered = searchQuery
            ? logs.filter(line => line.toLowerCase().includes(searchQuery.toLowerCase()))
            : logs.slice();

        let start = Math.max(0, filtered.length - this.maxLines);
        let fragments = [];
        let escapedQuery = searchQuery ? searchQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') : '';
        let regex = searchQuery ? new RegExp("(" + escapedQuery + ")", "gi") : null;

        for (let i = start; i < filtered.length; i++) {
            let text = filtered[i];
            if (regex) {
                text = text.replace(regex, "<span style='background:yellow'>$1</span>");
            }
            let color = this.isErrorLog(filtered[i]) ? " style='color:red'" : "";
            fragments.push(`<div class="log-line"${color}>${text}</div>`);  
        }
        container.innerHTML = fragments.join('');

        let lines = container.querySelectorAll(".log-line");
        lines.forEach(line => {
            line.addEventListener("click", () => {
                line.classList.toggle("selected");
            });
        });
    },

    isErrorLog: function (line) {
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
                    behavior: "smooth"
                });
            }
            this._scrollTimers[appName] = null;
        }, 100);
    }
};