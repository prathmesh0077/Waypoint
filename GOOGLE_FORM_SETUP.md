# Configure Google Forms payments

1. Create a form in Google Forms and title it for this Waypoint catalogue.
2. Add required short-answer questions for booking reference, package name, traveller count and total amount in INR. Add customer contact fields only where operationally necessary.
3. Insert the owner's merchant payment QR image with the form editor. Tell travellers to pay the exact amount shown in Waypoint. Add a payment transaction reference question and a file-upload question for the receipt. Mark the required questions in Forms and configure reasonable file limits.
4. Write a confirmation message explaining that Waypoint will show confirmation after manual verification.
5. Publish the form and copy its responder URL. Test it using a separate account and verify all response and file-upload permissions. File-upload questions generally require a Google sign-in.
6. Optionally use the form editor's prefill feature. Fill sample values, get the prefilled link, and copy the relevant `entry.<number>` keys. Set the full `https://docs.google.com/forms/d/e/.../viewform` responder URL for prefilling.
7. Load the following environment settings and restart the backend. Replace every example value with your own.

```dotenv
GOOGLE_FORM_URL=https://docs.google.com/forms/d/e/PLACEHOLDER/viewform
GOOGLE_FORM_ENTRY_BOOKING_REFERENCE=entry.101
GOOGLE_FORM_ENTRY_PACKAGE_NAME=entry.102
GOOGLE_FORM_ENTRY_TRAVELLER_COUNT=entry.103
GOOGLE_FORM_ENTRY_TOTAL_AMOUNT=entry.104
GOOGLE_FORM_ENTRY_CONTACT=
```

The `entry.101` through `entry.104` values above are examples. If the correct form opens with blank fields, check each ID against a fresh prefilled link from that form. Use distinct sample answers for the four questions so you can match each query key to the right field.

The `entry.*` values are optional. With only the URL, travellers copy the booking reference manually. With no form URL, they can still save and retrieve pending bookings. A shorter `forms.gle` link can be used without prefill.

To prefill a Contact question, set `GOOGLE_FORM_ENTRY_CONTACT` to its actual entry ID. Waypoint includes the current contact number from the traveller's profile when generating the payment link. Profiles without a number leave this question blank.

8. Create a demonstration booking and check that Continue to payment opens the correct responder form with the intended values. Check that the booking stays pending.
9. Review responses and receipts in Google Forms. Find the booking in the admin portal using the reference. Compare the package, expected amount and actual received merchant credit. Prefilled fields can be edited, so use the booking record and merchant transaction history for verification.
10. Open the booking and select Confirm booking after verification. Acknowledge the check and optionally record the payment reference and notes. The traveller sees the updated status in My bookings. Refunds are handled outside Waypoint.
