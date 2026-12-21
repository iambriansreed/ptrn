export const errorMessageId = (id: string) => `${id}-field-error`;
export const labelledById = (id: string) => `${id}-label`;
export const describedById = (id: string) => `${id}-description`;
export function propsWithAria<T extends Record<string, unknown>>({
    errorMessage,
    helperText,
    controlProps,
    id,
}: {
    errorMessage?: string;
    helperText?: string;
    controlProps: T;
    id: string;
}) {
    return {
        ...controlProps,
        id,
        'aria-errormessage': errorMessage ? errorMessageId(id) : undefined,
        // Field shows the error in place of the helper text, so an error leaves no description to point at.
        'aria-describedby': helperText && !errorMessage ? describedById(id) : undefined,
        'aria-invalid': errorMessage ? true : undefined,
    };
}
