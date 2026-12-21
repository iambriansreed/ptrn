import '@ptrn/web/DateMemorable';
import { DateMemorableProps, DateMemorableValue } from '@ptrn/react/DateMemorable';
import { ComponentType } from 'react';
import { version as webVersion } from '../../../packages/web/package.json';
import {
    Attributes,
    defined,
    elementHtml,
    fieldAttributes,
    USAGE_DESCRIPTION,
    useElementEvent,
} from 'src/wc/field-demo';
import { WebComponentDemo } from 'src/wc/types';

/** The element as a React component for the demo. */
const PtrnDateMemorable = 'ptrn-date-memorable' as unknown as ComponentType<any>;

type DemoProps = Partial<DateMemorableProps> & { label?: string; helperText?: string; errorMessage?: string };

/** The demo state as attributes: the value object becomes `month`, `day` and `year`; the Field props carry over. */
const memorableAttributes = (props: DemoProps): Attributes => ({
    ...fieldAttributes(props),
    label: props.label || undefined,
    'helper-text': props.helperText || undefined,
    'error-message': props.errorMessage || undefined,
    month: props.value?.month || undefined,
    day: props.value?.day || undefined,
    year: props.value?.year || undefined,
});

/** The demo state rendered as the element; a change goes back to the demo state as onChange does. */
function DateMemorableWc(props: DemoProps) {
    const ref = useElementEvent<CustomEvent<DateMemorableValue>>('ptrn-change', (event) =>
        props.onChange?.({ month: event.detail.month, day: event.detail.day, year: event.detail.year }),
    );
    return <PtrnDateMemorable {...defined(memorableAttributes(props))} ref={ref} />;
}

const USAGE = `<script type="module" src="https://cdn.jsdelivr.net/npm/@ptrn/web@${webVersion}/dist/cdn/ptrn-web.min.js"></script>

<form>
    <ptrn-date-memorable
        label="Date of birth"
        helper-text="For example: January 19 2000"
        name="birthday"
    ></ptrn-date-memorable>
</form>`;

export const dateMemorableWc: WebComponentDemo = {
    tag: 'ptrn-date-memorable',
    usage: USAGE,
    usageDescription: `${USAGE_DESCRIPTION} It submits \`name-month\`, \`name-day\` and \`name-year\`, and \`ptrn-change\` gives the date as \`detail.value\` (yyyy-mm-dd) once it is a real day.`,
    Wrapper: DateMemorableWc,
    toHtml: (props) => elementHtml('ptrn-date-memorable', memorableAttributes(props as DemoProps)),
};
