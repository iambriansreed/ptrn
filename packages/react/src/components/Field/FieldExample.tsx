import { useState } from 'react';
import { Field, FieldProps } from '.';
import { Input } from '-/components/Input';
import { ComponentExample } from '-/utils/demo';

export const FieldExample: ComponentExample<FieldProps & { value?: string }> = {
    render: ({ props, setState, id }) => {
        return (
            <Field
                {...props}
                errorMessage="Enter a project name."
                helperText="Use a short name your team will recognize."
                label="Project name"
            >
                <Input
                    id={props.controlId}
                    name={`example-${id}`}
                    onChange={(next: string) => setState({ value: next })}
                    value={props.value}
                />
            </Field>
        );
    },
};

export const Usage = () => {
    const [state, setState] = useState<string | undefined>(undefined);

    return (
        <Field
            controlId="example-control-id"
            helperText="Use a short name your team will recognize."
            label="Project name"
        >
            <Input
                id="example-control-id"
                name="example-text"
                onChange={(next) => {
                    setState(next);
                }}
                value={state}
            />
        </Field>
    );
};
