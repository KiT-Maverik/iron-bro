export enum Case_Impact {
    low = 1, // Use for cosmetic or non-blocking issues that do not impact business flow.
    mid = 2, // Use for partially degraded behavior where core flow still works with workaround.
    high = 3, // Use for business-critical failures that block key user scenarios.
}

export enum Case_Risk {
    low = 1, // Use for rarely visited functionality with low probability of user exposure.
    mid = 2, // Use for regularly visited functionality with moderate user exposure.
    high = 3, // Use for frequently used functionality touched in most user sessions.
}

export enum Case_Priority {
    critical = 6,
    high = 5,
    low = 3,
    medium = 4,
    trivial = 2,
}

export const E2E_Test_Meta_Env = {
    area: 'E2E_META_AREA',
    component: 'E2E_META_COMPONENT',
    priority: 'E2E_META_PRIORITY',
    tag: 'E2E_META_TAG',
    testType: 'E2E_META_TEST_TYPE',
} as const;
