# File Upload Page
This directory contains the files for the file-upload page of the Essentials Hub website.

The website design is implemented using HTML, CSS, and JavaScript.

## Files
- `file-upload-page.css`: The stylesheet for the file upload page
- `file-upload-page.html`: The basic UI for the file upload page
- `file-upload-page.js`: Handles file preview and displaying correct information
- `logo.png`: The Essentials Hub logo (transparent background)
- `profile_default.png`: The default profile image used for the user icon
- `logout-line-svgrepo-com.svg`: The logout icon
- `README.md`: The document you're reading right now!

## How to Run
1. Open VSCode and locate the Essentials-Hub directory.
2. Fetch the newly added branch: `git fetch`
3. Switch to the branch: `git switch feature/file-upload-page`
4. Select Run -> Run Without Debugging.
5. Choose what browser you want to use.

## Current Functionality
The file-upload page currently includes:
- Selecting a file for upload
- Previewing the selected file before submission
- Displaying a success card after the file is submitted through the current frontend interaction
- Disabling the submit button until a supported file is selected
- Logout option

Note: Uploading the file to the database has not yet been implemented. This functionality will be added when the frontend is connected to the backend.