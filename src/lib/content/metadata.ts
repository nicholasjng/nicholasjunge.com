import { normalizeTag } from '../utils/notes';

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
	if (typeof value !== 'string' && !(value instanceof Date))
		throw new Error(path + ': "' + key + '" is not a date');
	const date = new Date(value);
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
	if (typeof frontmatter.title !== 'string' || frontmatter.title.trim() === '') {
		throw new Error(`${path}: frontmatter needs a "title"`);
	}

	for (const key of ['description', 'image', 'cover']) {
		if (frontmatter[key] !== undefined && typeof frontmatter[key] !== 'string')
			throw new Error(path + ': expected a string for ' + key);
	}
	if (frontmatter.draft !== undefined && typeof frontmatter.draft !== 'boolean')
		throw new Error(path + ': expected a boolean for draft');
	const tags = frontmatter.tags;
	if (
		tags !== undefined &&
		(!Array.isArray(tags) || tags.some((tag) => typeof tag !== 'string' || !normalizeTag(tag)))
	)
		throw new Error(path + ': invalid tags');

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
