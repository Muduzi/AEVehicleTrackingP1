export const removeEmptyFormValues = <T extends Record<string, unknown>>(
  payload: T,
): Partial<T> =>
  Object.fromEntries(
    Object.entries(payload).filter(([, value]) =>
      typeof value === "string" ? value.trim().length > 0 : value != null,
    ),
  ) as Partial<T>;
