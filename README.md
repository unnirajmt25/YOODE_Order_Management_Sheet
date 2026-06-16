# YOODE Order Management Workflow

Welcome to the YOODE Artwork Production System. This document explains how an order moves through the different stages—from the moment a customer places an order to the final artwork approval.

There are three main roles in our system:
1. **CSR (Customer Service Representative)**: Talks to the customer, creates the order, and sends the final proofs.
2. **Designer**: Creates the actual artwork based on the customer's requirements.
3. **QA (Quality Assurance)**: Checks the designer's artwork for mistakes before it goes to the customer.

---

## The Workflow in Simple Terms

Here is the exact step-by-step journey of a single order.

### 🌟 Example Scenario
*A customer named **Sarah** wants 100 blue t-shirts with her company logo on the front.*

### Step 1: CSR Creates the Job
- **Action**: The CSR logs into the system, enters Sarah's details (100 blue t-shirts, logo on front), and clicks **Save**.
- **Database Status**: `Assigned to Designer` *(Note: The `AssignedToUserID` field will be `NULL` to indicate it is in the Unassigned Job Queue).*

### Step 2: Designer Picks Up & Works on the Job
- **Action**: A Designer (let's say, John) logs in and clicks **Get New Job**. Sarah's t-shirt order is assigned to his bin. The database sets the `AssignedToUserID` to John's ID.
- **Action**: John designs the t-shirt, exports the PDF/JPEG files, uploads them to the order, and clicks **Send to QA**.
- **Database Status**: Changes to `QA Review`.

### Step 3: QA Review Process
- **Action**: The QA person opens the order and checks John's design.
  - **Scenario A (Mistake Found)**: The QA notices the logo is on the back instead of the front. They write a note ("Logo should be on front") and click **Send to Designer**. 
    - **Database Status**: Changes to `Revision Required`.
  - **Scenario B (Perfect)**: The QA sees the design is perfect. They click **Send to CSR**.
    - **Database Status**: Changes to `Approved`.

### Step 4: CSR Sends Proof to Customer
- **Action**: The CSR sees the approved design and clicks **Send Proof to Customer**. They email the image to Sarah.
- **Database Status**: Changes to `Proof Sent to Customer`.

### Step 5: Customer Feedback
- **Action**: Sarah looks at the email.
  - **Scenario A (Changes Needed)**: Sarah says "Can we make the logo slightly bigger?". The CSR enters this note and clicks **Send to Designer**.
    - **Database Status**: Changes back to `Assigned to Designer`.
  - **Scenario B (Approved)**: Sarah replies "Looks great! Let's print it." The CSR clicks **Customer Approved (Mark Completed)**.
    - **Database Status**: Changes to `Completed`.

### Step 6: Production
- The artwork is fully approved! The job is marked as `Completed` in the system, and the physical printing/production can begin.

---

## Quick Reference: SQL Database Statuses

| Exact Database `Status` String | `AssignedToUserID` | Who is working on it? | What is happening? |
| :--- | :--- | :--- | :--- |
| **`Assigned to Designer`** | `NULL` | None (Unassigned Queue) | CSR just created the job. Waiting for a designer. |
| **`Assigned to Designer`** | *User ID* | Designer | The designer has pulled the job and is creating artwork. |
| **`Revision Required`** | *User ID* | Designer | The artwork was rejected by QA and needs fixing. |
| **`QA Review`** | *User ID* | QA | The artwork is done and waiting for quality checking. |
| **`Approved`** | *User ID* | CSR | QA approved the art; CSR needs to send it to the customer. |
| **`Proof Sent to Customer`**| *User ID* | Customer | Waiting for the customer to reply to the email. |
| **`Completed`** | *User ID* | Production | Everything is approved. Ready to print! |
