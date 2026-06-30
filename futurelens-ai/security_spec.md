# Firestore Security Specification

This document defines the attribute-based access control (ABAC) security specification for the FutureLens AI application collections.

## 1. Data Invariants
- **Identity Isolation**: A user can only access (read, write, delete) their own documents where `userId` (or the document ID for singletons) matches their own authenticated UID (`request.auth.uid`).
- **Owner Immutability**: The `userId` of a document cannot be modified once set.
- **Strict Validation**: All creations must strictly conform to expected key sets and payload sizes to prevent Denial of Wallet resource attacks.

## 2. The "Dirty Dozen" Payloads (Vulnerability Scenarios)
1. **Identity Spoofing on Create**: Attempting to create a task with a `userId` belonging to another user.
2. **PII Data Leak**: Attempting to query another user's profile (`users/{userId}`) without proper auth.
3. **Owner Modification on Update**: Attempting to change the `userId` field of an existing goal.
4. **Shadow Field Injection**: Attempting to inject random administrative attributes like `role: "admin"` into user profiles.
5. **Path ID Poisoning**: Attempting to inject a huge (>128 chars) or malformed document ID string.
6. **Task Status Bypass**: Attempting to update system-only AI priority parameters from client SDK.
7. **Infinite List / DOS**: Attempting to add an array of huge elements in a habit tracking list.
8. **Invalid Types**: Sending a numeric value for a string field like task `title`.
9. **Temporal Spoofing**: Attempting to manually supply a spoofed past `createdAt` timestamp.
10. **Query Scraping**: Attempting to query a collection (like schedules) without filtering by `userId == auth.uid`.
11. **Orphaned Write**: Attempting to add a schedule block referencing a non-existent task.
12. **Out of Boundary Write**: Attempting to enter negative progress values (e.g., `-50`) or values greater than `100` on a goal.

## 3. Security Rules Outline (Draft)

We will enforce these validations using functions defined in `firestore.rules`.
