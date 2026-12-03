---
id: RG-RT-008
name: 'Positional Data Hides Domain Fields'
summary: 'An ordered array or tuple carries domain records whose positions are easy to confuse.'
source: ai
categories: ['types', 'code-quality']
architectureStyles: ['agnostic']
languages: ['agnostic']
frameworks: ['agnostic']
runtimes: []
ecosystems: []
tools: []
agentEnvironments: []
supportingPublications:
    - title: 'Refactoring.Guru — Replace Array with Object'
      link: https://refactoring.guru/replace-array-with-object
    - title: 'John K. Ousterhout, A Philosophy of Software Design (1st ed., 2018), Chapter 18, Section 18.2 — generic Pair classes conceal field meaning'
      link: https://web.stanford.edu/~ouster/cgi-bin/book.php
reporter: null
---

# Positional Data Hides Domain Fields

## Problem

A tuple or array is used as a domain record whose slots represent different concepts—such as `[customerId, currency, amount]`—and callers must remember numeric positions. The risk comes from an **implicit schema** shared across call sites, not from arrays as a data structure.

## Consequences

A field added or reordered at one boundary can be interpreted as a different field by another consumer, even when both values share a compatible primitive type. Required validation, units and meaning are also harder to discover.

## Detection

Search for repeated numeric indexes, destructuring with inconsistent names, tuples passed between modules or serializers that treat each slot as a separate domain field. Confirm that changing an element order or introducing a new field could silently alter meaning in more than one consumer. Compare whether named tuples, typed records or a documented wire schema already provide an enforceable contract.

## Remediation

Apply **Replace Array with Object** to represent domain fields by name; update producers, consumers, validation and tests together. Preserve ordering and compatibility at binary/wire boundaries through an explicit mapping layer, rather than silently altering the on-the-wire representation. Verify defaults, optional fields and old serialized payloads.

## Exceptions

Fixed-dimensional vectors, matrix rows, binary protocols and short tuples with distinct static types may already have safe positional contracts. A new object is not useful when the positional meaning is standard, stable and well enforced.
