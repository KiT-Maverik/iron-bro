/** Native <dialog> dispatches a click on itself for clicks on ::backdrop.
 * Ignore clicks inside its bounding box, including dialog padding.
 */
export function isModalBackdropClick(
    target: EventTarget | null,
    dialog: HTMLDialogElement,
    clientX: number,
    clientY: number,
): boolean {
    if (target !== dialog) return false;
    const rect = dialog.getBoundingClientRect();
    return clientX < rect.left || clientX > rect.right || clientY < rect.top || clientY > rect.bottom;
}

/** Dismiss only when a primary-pointer gesture begins and ends on ::backdrop.
 * Click target alone is insufficient: a text selection can end off-dialog.
 */
export function shouldDismissBackdropPress(
    startOutside: boolean,
    endOutside: boolean,
    clickOutside: boolean,
): boolean {
    return startOutside && endOutside && clickOutside;
}
