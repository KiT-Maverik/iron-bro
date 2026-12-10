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
