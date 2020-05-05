function groupByUrl(xs) {
    const key = "url";
    return xs.reduce(function (rv, x) {
        const domain = extractHostname(x[key]);
        (rv[domain] = rv[domain] || []).push(x);
        return rv;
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