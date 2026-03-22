# Immich-cull

I want to create a webapp using typescript and react that will be used for culling photos that is hosted on my NAS. I use Immich for photo storage and management. I take a lot of photos and just so that I get a good shot, I take multiple of the same scene. So, there are many duplicates. All these photos end up on my NAS and I use Immich for photo management. Here's what I want the web app to do:

## Features
- compare 2 adjacent images side by side with the option to pin one of the images so that I can navigate through rest of the images for easy comparison
- synchronized zoom and pan into a specific detail on the pinned image, automatically mirroring that exact zoom and position on the comparison image to easily check for critical focus on faces or subjects
- Keyboard-centric navigation lets you map actions like pin, swap, mark delete, skip, and next to specific keys, ensuring you can fly through a batch of photos without ever reaching for your mouse
- Time-based burst grouping automatically clusters photos taken within a few seconds of each other, instantly presenting you with logical batches to compare rather than forcing you to manually figure out where a burst sequence begins and ends.
- A non-destructive review queue holds your "delete" and "keep" decisions in local state until you explicitly click a final commit button, providing a built-in undo mechanism for accidental keystrokes before any permanent API actions are fired

## Rough technical direction
A few notes on how I want this done:
- use Immich API key to access my Immich instance (on my NAS)
- I want to be able to deploy this using Docker and be on the same docker network as my Immich
- use Immich APIs or the Immich SDK to perform operations

## Phases and milestones
This is quite a huge project. I want this to be done in phases.
- Phase 1: Let's start simple and get the side-by-side image comparison, keyboard navigation, synchronized zoom and pan first. In this phase, we only use files from local. No connection to Immich instance, no API keys, nothing. Plain and simple.
- Phase 2: Let's add more features like time-based burst grouping to cluster photos taken within a few minutes of each other. And let's also have the non-destructive review queue feature described above.
- Phase 3: Once I confirm that all these features work and I'm happy with it, we'll move to phase 3 where we use Immich API key, the APIs or the SDK, the Immich instance and port, etc.
- Phase 4: We move to deploying this to Docker. When we get to this phase, ask me for the existing docker files and the whole setup in order for you to better understand how to build this. Once you have everything you need, create the appropriate docker file that can be easily integrated with my existing docker project.

I've explained the phases so that you don't build everything at once. But while designing the eariler phases, I want you to think about future phases and model your code accordingly to avoid major refactoring in the later phases. Implement this project phase by phase. Only after I'm satisfied with the implementation of a phase I will tell you to move to the next phase.

## Additional Notes
Use standard development and security practices - like storing secrets in .env files, for example. I prefer the Bun javascript runtime for its extensive standard library. Use the frontend-design skill to make the UI/UX beautiful and intuitive.
