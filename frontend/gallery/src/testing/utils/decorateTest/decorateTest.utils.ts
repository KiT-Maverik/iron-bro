import { Case_Impact, Case_Priority, Case_Risk } from '@testing/constants';

export type Case_Area = 'API' | 'UI' | 'hooks' | 'utils';
export type Case_Level = 'e2e' | 'integration' | 'unit';
export type Case_Type = 'contract' | 'functional' | 'user-journey';

export { Case_Impact, Case_Priority, Case_Risk };

export type TestMeta = {
    area: Case_Area;
    component: string[];
    impact: Case_Impact;
    risk: Case_Risk;
    tags?: string[];
    testLevel: Case_Level;
    testType: Case_Type;
    priorityOverride?: Case_Priority;
};

export type ConfigureTestMetaInput = TestMeta;

export type TestMetaLabel = {
    name: string;
    value: string;
};

export type ConfigureTestMetaResult = {
    labels: TestMetaLabel[];
    priorityLevel: keyof typeof Case_Priority;
    priorityScore: Case_Priority;
};

const toPriorityLevel = (score: Case_Priority): keyof typeof Case_Priority =>
    Case_Priority[score] as keyof typeof Case_Priority;

const toLabel = (name: string, value: string): TestMetaLabel => ({
    name,
    value,
});

const toListLabels = (name: string, values: string[] = []): TestMetaLabel[] =>
    values.map((value) => toLabel(name, value));

export const decorateTest = (meta: TestMeta): ConfigureTestMetaResult => {
    const calculatedPriorityScore = (meta.impact + meta.risk) as Case_Priority;
    const calculatedPriorityLevel = toPriorityLevel(calculatedPriorityScore);
    const isManualPriority = meta.priorityOverride !== undefined;
    let priorityScore = calculatedPriorityScore;
    let priorityLevel = calculatedPriorityLevel;

    if (meta.priorityOverride !== undefined) {
        priorityScore = meta.priorityOverride;
        priorityLevel = toPriorityLevel(meta.priorityOverride);
    }

    const prioritySource = isManualPriority ? 'human' : 'calculated';
    const testLevel = meta.testLevel;

    const labels: TestMetaLabel[] = [
        toLabel('area', meta.area),
        toLabel('impact', String(meta.impact)),
        toLabel('priorityLevel', priorityLevel),
        toLabel('priorityScore', String(priorityScore)),
        toLabel('prioritySource', prioritySource),
        toLabel('risk', String(meta.risk)),
        ...toListLabels('tag', meta.tags),
    ];

    labels.push(...toListLabels('component', meta.component));
    labels.push(toLabel('testType', meta.testType));
    labels.push(toLabel('testLevel', testLevel));

    return {
        labels,
        priorityLevel,
        priorityScore,
    };
};
