import '@ptrn/web/DatePickerRange';
import { DatePickerRangeProps, DatePickerRangeValue } from '@ptrn/react/DatePickerRange';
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
const PtrnDatePickerRange = 'ptrn-date-picker-range' as unknown as ComponentType<any>;

type DemoProps = Partial<DatePickerRangeProps>;

/** The demo state as attributes: the value object becomes `start` and `end`. */
const rangeAttributes = (props: DemoProps): Attributes => ({
    ...fieldAttributes(props),
    start: props.value?.start || undefined,
    end: props.value?.end || undefined,
    'start-label': props.startLabel || undefined,
    'end-label': props.endLabel || undefined,
    'date-helper-text': props.helperText || undefined,
    'min-date': props.minDate || undefined,
    'max-date': props.maxDate || undefined,
});

/** The demo state rendered as the element; a change goes back to the demo state as onChange does. */
function DatePickerRangeWc(props: DemoProps) {
    const ref = useElementEvent<CustomEvent<DatePickerRangeValue>>('ptrn-change', (event) =>
        props.onChange?.({ start: event.detail.start, end: event.detail.end }),
    );
    return <PtrnDatePickerRange {...defined(rangeAttributes(props))} ref={ref} />;
}

const USAGE = `<script type="module" src="https://cdn.jsdelivr.net/npm/@ptrn/web@${webVersion}/dist/cdn/ptrn-web.min.js"></script>

<form style="width: 320px">
    <ptrn-date-picker-range label="Event dates" name="event"></ptrn-date-picker-range>
</form>`;

export const datePickerRangeWc: WebComponentDemo = {
    tag: 'ptrn-date-picker-range',
    usage: USAGE,
    usageDescription: `${USAGE_DESCRIPTION} It submits \`name-start\` and \`name-end\` as mm/dd/yyyy.`,
    Wrapper: DatePickerRangeWc,
    toHtml: (props) => elementHtml('ptrn-date-picker-range', rangeAttributes(props as DemoProps)),
};
