# SHIKKHA open-source release checklist

This checklist tracks the work required before the complete application source is announced as ready for public contributions.

## Repository foundation

- [x] Public GitHub repository created.
- [x] Project overview and live application link documented.
- [x] Contribution guidance added.
- [x] Security reporting guidance added.
- [x] Bug and feature request templates added.
- [x] Pull request template added.
- [ ] Select and add a project-wide open-source license.
- [ ] Confirm the license and attribution requirements for every bundled dependency, font, icon, image, sound, and other asset.

## Application source upload

- [ ] Upload the complete application source and required static assets.
- [ ] Preserve the original directory structure and filenames.
- [ ] Include dependency manifests and lockfiles where applicable.
- [ ] Include an example environment/configuration file with placeholders only, if required.
- [ ] Remove API keys, tokens, passwords, private keys, personal data, and deployment secrets.
- [ ] Check that no private student records or user-generated data are included.
- [ ] Preserve third-party license and notice files.

## Documentation and verification after upload

- [ ] Update the README project structure to match the actual repository.
- [ ] Add exact local setup, development, build, test, and deployment instructions.
- [ ] Document required environment variables without publishing their values.
- [ ] Verify the documented commands from a clean checkout.
- [ ] Test the app in a current browser and check the console.
- [ ] Check the English and Bangla experience.
- [ ] Check responsive layouts, accessibility basics, and reduced-motion behavior.
- [ ] Add suitable automated checks only after identifying the actual stack and build process.
- [ ] Review all dependencies and their licenses.
- [ ] Confirm that the live deployment configuration is documented accurately.

## Release

- [ ] Confirm the chosen license is present at the repository root.
- [ ] Confirm README badges and links work.
- [ ] Create a tagged release and publish release notes.
- [ ] Announce that the source is available and invite contributions.

**Important:** The repository being public does not, by itself, grant permission to reuse, modify, or redistribute its contents. Do not describe SHIKKHA as licensed open source until the project-wide license and third-party notices have been checked.
