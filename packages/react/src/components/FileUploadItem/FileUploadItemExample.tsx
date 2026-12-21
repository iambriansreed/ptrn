import { useState } from 'react';
import { FileUploadItem } from './FileUploadItem';
import { FileUploadItemProps } from '.';
import { useTimeout } from '-/hooks/useTimeout';
import { ComponentExampleFn, Preset } from '-/utils/demo';
import { FileUploadStatus } from '-/utils/fileUploads';
import { randomNumber } from '-/utils/random';

export const presets: Preset<FileUploadItemProps>[] = [
    {
        label: 'Long file name',
        propState: {
            fileName: 'annual-budget-review-and-planning-notes-2026.txt',
            status: 'uploading' as FileUploadStatus,
            cancelButtonLabel: 'Close',
            fileSize: 10,
            id: '10',
        },
    },
    {
        label: 'State: uploading',
        propState: {
            fileName: 'team-photo.png',
            status: 'uploading' as FileUploadStatus,
            fileSize: 1.2,
            cancelButtonLabel: 'Cancel',
            id: '1.2',
        },
    },
    {
        label: 'State: success',
        propState: {
            fileName: 'project-report.pdf',
            status: 'complete' as FileUploadStatus,
            cancelButtonLabel: 'Remove',
            fileSize: 42,
            id: '42',
        },
    },
    {
        label: 'State: failed',
        propState: {
            fileName: 'meeting-notes.txt',
            status: 'error' as FileUploadStatus,
            errorMessage: 'File too large. Please upload a smaller file.',
            cancelButtonLabel: 'Remove',
            fileSize: 10000000,
            id: '10000000',
        },
    },
];

export const FileUploadItemExample: ComponentExampleFn<FileUploadItemProps> = ({ action }) => ({
    render: ({ props, preset }) => {
        let progress = props.progress;

        if (preset?.label === 'State: success') progress = 100;

        return (
            <FileUploadItemExampleRender
                key={preset?.label}
                {...props}
                onCancel={() => action('Cancel clicked')}
                progress={progress}
            />
        );
    },
    presets,
    variants: false,
});

function FileUploadItemExampleRender({ progress, ...props }: FileUploadItemProps) {
    const [progressNum, setProgressNum] = useState(progress || 0);
    const timeout = useTimeout();

    const updateProgress = (previousProgress: number) => () => {
        const next = Math.round(Math.min(previousProgress + randomNumber(0, 20), 100));
        setProgressNum(next);
        if (next < 100) timeout.set(updateProgress(next), 1000);
    };

    if (props.status === 'uploading') timeout.set(updateProgress(progressNum), 1000);

    return <FileUploadItem {...props} progress={progressNum} />;
}
