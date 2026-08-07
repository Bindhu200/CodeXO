export function downloadCSV(filename, headers, rows) {
    const escapeCell = (val) => `"${(val ?? "").toString().replace(/"/g, '""')}"`;
    const csvBody = rows.map((row) => headers.map((h) => escapeCell(row[h.key])).join(",")).join("\n");
    const csv = [headers.map((h) => escapeCell(h.label)).join(","), csvBody].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

export function downloadGlobalLeaderboardCSV(sortedLeaderboard) {
    const headers = [
        { key: "rank", label: "Rank" },
        { key: "username", label: "Username" },
        { key: "lang", label: "Top Language" },
        { key: "accuracy", label: "Accuracy (%)" },
        { key: "avgTime", label: "Avg Runtime (ms)" },
        { key: "avgMem", label: "Avg Memory (MB)" },
        { key: "easy", label: "Easy Solved" },
        { key: "medium", label: "Medium Solved" },
        { key: "hard", label: "Hard Solved" },
        { key: "total", label: "Total Solved" }
    ];

    const rows = sortedLeaderboard.map((r, i) => ({
        rank: r.currentRank || i + 1,
        username: r.username || "-",
        lang: r.mostUsedLanguage || "N/A",
        accuracy: r.acceptanceRate?.toFixed(1) || "0.0",
        avgTime: r.avgExecutionTime != null ? (r.avgExecutionTime * 1000).toFixed(0) : "-",
        avgMem: r.avgMemoryUsed != null ? Number(r.avgMemoryUsed).toFixed(1) : "-",
        easy: r.easySolved || 0,
        medium: r.mediumSolved || 0,
        hard: r.hardSolved || 0,
        total: r.problemsSolved || 0
    }));

    downloadCSV("global_leaderboard.csv", headers, rows);
}

export function downloadContestStandingsCSV(inspectedContest, filteredContestLb) {
    const headers = [
        { key: "rank", label: "Rank" },
        { key: "username", label: "Username" },
        { key: "solved", label: "Problems Solved" },
        { key: "score", label: "Total Score" }
    ];

    const rows = filteredContestLb.map((lb, i) => ({
        rank: lb.rank || i + 1,
        username: lb.username || "-",
        solved: lb.problemsSolved ?? lb.solvedCount ?? "-",
        score: lb.score || 0
    }));

    const filename = `${(inspectedContest?.title || 'assessment').replace(/[^a-z0-9]/gi, '_').toLowerCase()}_standings.csv`;
    downloadCSV(filename, headers, rows);
}
