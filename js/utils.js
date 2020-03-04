function groupByUrl(xs) {
    const key = "url";
    return xs.reduce(function (rv, x) {
        const domain = removeTrailingSlash(removeProtocol(x[key]));
        (rv[domain] = rv[domain] || []).push(x);
        return rv;
    }, {});
}

function removeProtocol(url) {
    const protocol = "https://";
    return url.includes(protocol) ? url.slice(protocol.length) : url;
}

function removeTrailingSlash(url) {
    return url.charAt(url.length - 1) === "/" ? url.slice(0, url.length - 1) : url;
}