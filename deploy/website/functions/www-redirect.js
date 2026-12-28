async function handler(event) {
	const request = event.request;
	return {
		statusCode: 301,
		statusDescription: 'Moved Permanently',
		headers: {
			location: {
				value: 'https://nicholasjunge.com' + request.uri + serializeQuerystring(request.querystring)
			}
		}
	};
}
