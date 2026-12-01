function serializeQuerystring(querystring) {
	const params = [];
	for (const key in querystring) {
		const entry = querystring[key];
		const values = entry.multiValue || [entry];
		values.forEach((item) => params.push(item.value === '' ? key : key + '=' + item.value));
	}
	return params.length ? '?' + params.join('&') : '';
}

// adapter-static writes /notes as notes.html, but S3 only matches exact keys.
// Without this, every extensionless path misses and falls through to the error page.
async function handler(event) {
	const request = event.request;
	const uri = request.uri;

	if (uri === '/') {
		request.uri = '/index.html';
	} else if (uri.endsWith('/')) {
		// Pages reference their assets with relative URLs (./_app/...), which
		// resolve one level too deep when the page is served under a trailing
		// slash. The host is spelled out so that a path like //example.com/
		// cannot turn into a protocol-relative redirect to another site.
		return {
			statusCode: 301,
			statusDescription: 'Moved Permanently',
			headers: {
				location: {
					value:
						'https://nicholasjunge.com' +
						(uri.replace(/\/+$/, '') || '/') +
						serializeQuerystring(request.querystring)
				}
			}
		};
	} else if (!uri.slice(uri.lastIndexOf('/') + 1).includes('.')) {
		request.uri = uri + '.html';
	}

	return request;
}
