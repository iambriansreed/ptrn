import './file-upload-item.scss';
import { SvgDelete } from '@ptrn/icons/Delete';
import { SvgFilePresent } from '@ptrn/icons/FilePresent';
import { Button } from '-/components/Button';
import { InlineAlert } from '-/components/InlineAlert';
import { ProgressBar } from '-/components/ProgressBar';
import { Truncated } from '-/components/Truncated';
import { DEFAULT_ERROR_MESSAGE, FileEntry } from '-/utils/fileUploads';

export type FileUploadItemProps = FileEntry & {
    /**
     * The function to call when the Cancel button is clicked, with the file's name and its entry id. Two files can
     * share a name; the id tells them apart.
     *
     * @required
     */
    onCancel: (file: Pick<FileEntry, 'fileName' | 'id'>) => void;
    /**
     * The label used for tooltip text for the Cancel button.
     *
     * @default Cancel
     */
    cancelButtonLabel?: string;
};

/**
 * A component that represents an uploaded item and its status.
 *
 * Usually used with FileUpload to display individual files being uploaded.
 *
 * @example
 *     import { FileUploadItem } from '@ptrn/react/FileUploadItem';
 *
 *     <FileUploadItem
 *         id="team-photo"
 *         fileName="team-photo.jpg"
 *         fileSize={1.43}
 *         status="uploading"
 *         progress={40}
 *         onCancel={() => sendSnackbar('Upload cancelled.')}
 *     />;
 *
 * @uswds File input
 * @name FileUploadItem
 * @phase Stable
 */
export function FileUploadItem({
    id,
    fileName = '',
    status,
    fileSize,
    onCancel,
    cancelButtonLabel: onCancelToolTip = 'Cancel',
    progress = 0,
    errorMessage = DEFAULT_ERROR_MESSAGE,
}: FileUploadItemProps) {
    const subText = [fileSizeFormat(fileSize), status].filter(Boolean).join(' • ');

    return (
        <div data-ptrn="file-upload-item">
            <div data-row>
                <div data-icon>
                    <SvgFilePresent aria-hidden />
                </div>
                <div data-info>
                    <Truncated data-file-name>{fileName}</Truncated>
                    <span data-file-details>{subText}</span>
                </div>
                <Button
                    // Each item in a list has a cancel button; the name says which file it cancels, starting with the
                    // visible tooltip text so voice control still matches it.
                    aria-label={`${onCancelToolTip || 'Cancel'} ${fileName}`}
                    icon={<SvgDelete />}
                    iconOnly
                    label={onCancelToolTip || 'Cancel'}
                    onClick={() => onCancel({ fileName, id })}
                    size="large"
                    variant="tertiary"
                />
            </div>
            <div data-status>
                {status === 'error' ? (
                    <InlineAlert label={errorMessage} variant="error" />
                ) : (
                    <ProgressBar
                        align="left"
                        completion={progress}
                        label={`${
                            Math.max(0, Math.min(100, Math.round(progress))) // Ensure completion is between 0 and 100
                        }%`}
                    />
                )}
            </div>
        </div>
    );
}

const KB = 1024;
const MB = 1024 * KB;
const GB = 1024 * MB;

/**
 * This is a simple utility to format file sizes in a human-readable way
 *
 * Lets not support terrabytes or petabytes for now.
 *
 * - @param fileSize {number | null | undefined} - The size of the file in bytes.
 * - @returns {string | null | undefined} A string representing the file size in a human-readable format or the original
 *   value if it cannot be formatted.
 */
function fileSizeFormat(fileSize?: number): string | undefined {
    if (!fileSize) return 'Unknown size';

    const fileSizeMb = fileSize * MB; // Convert bytes to MB

    const roundUp2 = (num: number) => Math.ceil(num * 100) / 100;

    if (fileSizeMb < MB) return `${roundUp2(fileSizeMb / KB)} KB`;
    if (fileSizeMb < GB) return `${roundUp2(fileSizeMb / MB)} MB`;
    return `${roundUp2(fileSizeMb / GB)} GB`;
}
