/**
 * Validate and coerce req.body / req.query / req.params with Zod schemas.
 * Parsed values replace the originals, so unknown keys are stripped (or rejected
 * when the schema is .strict()).
 */
export const validate =
  ({ body, query, params } = {}) =>
  (req, _res, next) => {
    try {
      if (params) req.params = params.parse(req.params);
      if (query) req.query = query.parse(req.query);
      if (body) req.body = body.parse(req.body ?? {});
      next();
    } catch (err) {
      next(err);
    }
  };
