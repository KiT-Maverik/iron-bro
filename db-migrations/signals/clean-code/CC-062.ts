import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed editorial seed from signals/clean-code/CC-062.md; database identity is allocated on import. */
const signal = {
    slug: 'overlapping-lifecycle-owners-can-dispose-the-same-resource-twice',
    name: 'Overlapping Lifecycle Owners Can Dispose the Same Resource Twice',
    summary:
        'Independently scheduled renderers, tasks, or lifecycle callbacks can each release the same externally owned resource, causing double-disposal or use-after-release under supported overlap.',
    source: 'ai',
    category: SignalCategoryCode.RLB,
    areas: ['backend', 'frontend'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        "A resource with a nontrivial native, file, connection, GPU, worker, or subscription lifetime is created or released through **two independently scheduled owners**. A rerender, cancelled asynchronous load, cleanup callback, or handoff can race with another owner's teardown. Both owners may dispose the same allocation or one may use it after release, even though each callback looks locally correct.\n\nThe second edition describes a React Native/Skia application with two rendering systems whose lifecycles are not synchronized. After asynchronous design loading was introduced, a premature renderer mount and subsequent rerender could trigger duplicate deletion of Skia resources and crash the application. The author addressed the issue by allowing Skia rendering only after loading finished, stopping the renderer before switching designs, and restarting it when the new design was ready. **The signal is the ownership and lifecycle race**, not that using Skia or multiple rendering engines is inherently wrong.",
    consequences:
        '- Double-free, use-after-free, native-library crashes, stale handles, or corrupted resource state may arise only under particular schedule interleavings.\n- UI or task retries and cancellation can cause cleanup to execute more than once while another owner still uses the object.\n- Serialized tests and ordinary component mounts may pass although a realistic async rerender or handoff violates the resource-lifetime contract.',
    detection:
        "Identify a resource that requires explicit disposal or has meaningful ownership rules. Trace all creation, sharing, mounting, unmounting, cancellation, callback and release paths, including external library hooks that may schedule their own cleanup. Establish a reachable sequence where overlapping owners dispose the **same identity** twice or use it after its owner has released it. Confirm whether the library handles repeated disposal, reference counting or cancellation internally before reporting. Try an independently controlled delayed-load/rerender/replacement sequence or a lifecycle trace recording resource identity and disposal events.\n\nFor the book's case, ask whether React Native can mount or rerender the Skia surface while design loading is incomplete, or while the old Skia surface is being torn down. The source demonstrates a real cross-renderer ownership problem; it does not prove that every async effect or rerender is unsafe.\n\n**Deduplication:** **CC-016** covers general unsynchronized shared-state transitions; this signal is specifically **double ownership of a resource's teardown/use lifetime**. **CC-018** covers an unspecified precondition on operation ordering, and **CC-040** covers workers left blocked at concurrent shutdown. Report one primary cause for one observed race, not three overlapping findings.",
    remediation:
        "Assign an explicit owner to the resource and define its ready, active, stopping, and disposed states. Ensure teardown is single-owner or safely idempotent when the library supports it, and prevent new use while disposal or replacement proceeds. Sequence asynchronous loading and visual/resource activation so stale completions cannot reattach an old resource; use generation tokens or cancellation where relevant. Keep the resource's lifecycle within a clear boundary, test overlapping mount/unmount and load/cancel cases, and verify the exact external library's disposal contract. Do not add arbitrary delays as a substitute for establishing ownership.",
    exceptions:
        'Correctly reference-counted, idempotently disposed, or framework-owned resources may legitimately have multiple callers invoking cleanup without double free. A library that atomically transfers ownership can safely support overlapping logical tasks. Not every rerender creates or releases a native resource. A reported violation requires a concrete ownership contract and credible shared-resource identity or use-after-release schedule, not merely asynchronous code.',
    supportingPublications: ['clean-code-2e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['clean-code-2e'] as const satisfies readonly SignalSetSlug[];
export default signal;
