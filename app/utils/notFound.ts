export const notFound = () =>
	createError({ statusCode: 404, statusMessage: "Not found", fatal: true })
