function serializeQuerystring(querystring) {
	const params = [];
	for (const key in querystring) {
		const entry = querystring[key];
		const values = entry.multiValue || [entry];
		values.forEach((item) => params.push(item.value === '' ? key : key + '=' + item.value));
	}
	return params.length ? '?' + params.join('&') : '';
}
