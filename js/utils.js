function groupByUrl(rows, filter) {
    const key = "url";
    return rows.reduce((grouped, row) => {
        const domain = extractHostname(row[key]);
        if (!filter || row[key].toLowerCase().includes(filter.toLowerCase()) || row.partition.toLowerCase().includes(filter.toLowerCase()))
            (grouped[domain] = grouped[domain] || []).push(row)
        return grouped;
    }, {});
}

function removeProtocol(url) {
    const protocols = ["https://", "http://"];
    for (let protocol of protocols) {
        url = url.includes(protocol) ? url.slice(protocol.length) : url
    }
    return url
}

function removeTrailingSlash(url) {
    return url.charAt(url.length - 1) === "/" ? url.slice(0, url.length - 1) : url;
}

function extractHostname(url) {
    return removeTrailingSlash(removeProtocol(url));
}

function filterByDomain(tabHostname, sessions) {
    let wildcardSessions = [];
    let partialWildcardSessions = [];
    let matchedSessions = [];

    for (const session of sessions) {
        let savedUrl = extractHostname(session.url);
        if (savedUrl === "*") {
            wildcardSessions.push(session)
        } else if (RegExp(/\*/).test(savedUrl)) { //URLs with wildcard
            savedUrl = RegExp(
                savedUrl
                    .replace(/([\.\-])/g, "\\$1")
                    .replace(/\*/g, ".*")
            );
            if (savedUrl.test(tabHostname)) {
                partialWildcardSessions.push(session);
            }
        } else if (tabHostname.indexOf(savedUrl) === 0) { //non wildcard URLs
            matchedSessions.push(session);
        }
    }
    return wildcardSessions.concat(partialWildcardSessions.concat(matchedSessions))

}

function displayVersion(element) {
    const manifestData = chrome.runtime.getManifest();
    element.innerHTML = manifestData.version
}

// https://stackoverflow.com/a/51567564
function isHexColourDark(colour) {
    const hex = colour.replace('#', '');
    const c_r = parseInt(hex.substr(0, 2), 16);
    const c_g = parseInt(hex.substr(2, 2), 16);
    const c_b = parseInt(hex.substr(4, 2), 16);
    const brightness = ((c_r * 299) + (c_g * 587) + (c_b * 114)) / 1000;
    return brightness < 195;
}

function isColourWhite(colour) {
    return ['#fff', '#ffffff', 'white', 'White'].includes(colour)
}