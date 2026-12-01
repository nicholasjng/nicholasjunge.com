export interface BaseMetadata {
	title: string;
	publishedOn?: string;
	updatedOn?: string;
	draft?: boolean;
}

// YAML parses an unquoted date into a Date. Dates are normalized to ISO
// strings so that the metadata serializes the same everywhere.
function toIsoDate(path: string, key: string, value: unknown): string | undefined {
	if (value === undefined || value === null || value === '') return undefined;
	const date = new Date(value as string | Date);
	if (Number.isNaN(date.getTime())) {
		throw new Error(`${path}: "${key}" is not a date: ${String(value)}`);
	}
	return date.toISOString();
}

/**
 * Validate and normalize the frontmatter of a content file.
 *
 * Parameters
 * ----------
 * path
 *     Path of the file, used in error messages.
 * frontmatter
 *     The parsed YAML frontmatter.
 *
 * Returns
 * -------
 * M
 *     The frontmatter, with its dates as ISO strings.
 *
 * Raises
 * ------
 * Error
 *     If the title is missing, a date cannot be parsed, or ``updatedOn`` is
 *     set without ``publishedOn`` or lies before it.
 */
export function toMetadata<M extends BaseMetadata>(
	path: string,
	frontmatter: Record<string, unknown>
): M {
	if (typeof frontmatter.title !== 'string' || frontmatter.title === '') {
		throw new Error(`${path}: frontmatter needs a "title"`);
	}

	const publishedOn = toIsoDate(path, 'publishedOn', frontmatter.publishedOn);
	const updatedOn = toIsoDate(path, 'updatedOn', frontmatter.updatedOn);
	if (updatedOn && !publishedOn) {
		throw new Error(`${path}: "updatedOn" needs a "publishedOn"`);
	}
	// ISO strings in UTC compare the same way as the dates they stand for.
	if (updatedOn && publishedOn && updatedOn < publishedOn) {
		throw new Error(`${path}: "updatedOn" is earlier than "publishedOn"`);
	}

	return { ...frontmatter, publishedOn, updatedOn } as M;
}

/** The date of the last revision: ``updatedOn`` if set, else ``publishedOn``. */
export function lastModified(metadata: BaseMetadata): string | undefined {
	return metadata.updatedOn ?? metadata.publishedOn;
}

/** The most recent revision date among entries, or ``undefined`` if none is dated. */
export function latestModified(entries: { metadata: BaseMetadata }[]): string | undefined {
	return entries
		.map((entry) => lastModified(entry.metadata))
		.filter((date) => date !== undefined)
		.sort()
		.at(-1);
}
