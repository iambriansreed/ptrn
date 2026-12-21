import { ModalProps, Modal } from '.';
import { Button } from '-/components/Button';
import { Checkbox } from '-/components/Checkbox';
import { ListItem } from '-/components/ListItem';
import { ComponentExampleFn } from '-/utils/demo';

export const ModalExample: ComponentExampleFn<ModalProps> = ({ action }) => ({
    variants: false,
    render: ({ props, setState }) => {
        const label = 'Open modal';
        const { children, ...modalProps } = props;

        return (
            <>
                <Button label={label} onClick={() => setState({ open: true })} />
                <Modal data-example-component id="exampleId" {...modalProps} onClose={() => setState({ open: false })}>
                    {children}
                </Modal>
            </>
        );
    },
    presets: [
        // confirmation modal
        {
            value: 'confirmation',
            label: 'Modal (confirmation)',
            propState: {
                header: 'Change your email',
                description: 'Confirm the change to your email address.',
                children: (
                    <p>
                        We will send a confirmation link to your new address. Open the link within 24 hours to finish
                        the change. Until then, keep signing in with your current email.
                    </p>
                ),
                callToAction: {
                    label: 'Confirm',
                    onClick: () => action('Confirm clicked'),
                },
                cancelButton: 'Cancel',
            },
        },
        {
            value: 'super long content',
            label: 'Modal (scrolling)',
            propState: {
                header: 'Choose options',
                description: 'Pick the options you want to turn on.',
                children: (
                    <div
                        style={{
                            display: 'flex',
                            flexDirection: 'column',
                        }}
                    >
                        <p>Choose as many as you need. You can change them later in settings.</p>
                        {Array(30)
                            .fill('')
                            .map((_, index) => (
                                <ListItem
                                    as="label"
                                    key={`key${index}`}
                                    label={`Option ${index + 1}`}
                                    onClick={() => action(`Option ${index + 1} clicked`)}
                                    trailing={<Checkbox aria-label="" name="" onChange={() => {}} value="" />}
                                />
                            ))}
                    </div>
                ),
            },
        },
    ],
});
