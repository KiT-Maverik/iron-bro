---
id: RG-RT-008
name: "Positional Data Hides Domain Fields"
summary: "An ordered array or tuple carries domain records whose positions are easy to confuse."
source: ai
categories: ["types","code-quality"]
architectureStyles: ["agnostic"]
languages: []
frameworks: []
runtimes: []
ecosystems: []
tools: []
agentEnvironments: []
supportingPublications:
  - title: "Refactoring.Guru — Replace Array with Object"
    link: https://refactoring.guru/replace-array-with-object
reporter: null
---

# Positional Data Hides Domain Fields

## Problem
Callers must memorize numeric indexes that encode distinct domain properties and cannot reliably express invariants.

## Consequences
Reordering or adding fields silently corrupts meaning and makes maintenance error-prone.

## Detection
Look for long-lived or shared positional data with many named concepts; check for magic offsets or inconsistent field order across call sites.

## Remediation
Replace the opaque positional representation with named fields in a record or value object, update call sites and validate serialization boundaries explicitly.

## Exceptions
Compact numeric vectors, binary protocols and small well-typed tuples can be more appropriate than named objects.
