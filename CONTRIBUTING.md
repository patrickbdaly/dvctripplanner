# Contributing

Thank you for helping. This is a hobby project, so replies can take a while.

## Report something

You do not need to know how to code. [Open an issue](https://github.com/patrickbdaly/dvctripplanner/issues/new/choose)
and pick the form that fits:

- **Wrong or missing points** when a number does not match Disney's chart
- **Problem or question** when something on the site does not work or is not clear
- **Idea** when you would like something new

Issues are public. Leave out your membership number, reservation numbers and contact details. Report
security problems [in private](SECURITY.md) instead.

## Update the points

[Updating the points charts](docs/points-charts.md) explains how. The points must come from Disney's
own PDF. No code changes are needed.

## Change the code

For anything bigger than a small fix, open an issue first, so that you do not spend time on something
that will not be merged.

1. Fork the repository and make a branch.
2. Set it up as the [README](README.md#run-it) describes.
3. Make the change. Add or update a test if it changes how something works.
4. Run `npm run check`, which needs Google Chrome and takes about a minute. If only the formatting
   fails, `npm run format` fixes it.
5. Open a pull request that says what changed and why. Add a screenshot if it changes how the site
   looks.

Please keep these as they are:

- **The `id` of a resort, view or room.** Trips that visitors have saved refer to them.
- **No server, accounts or tracking.** The site is static, and trips stay in the visitor's browser.
- **No Disney logos, artwork, photos or PDFs in the repository.** They belong to their owners. Link to
  them instead.

If you used an AI tool, check its work yourself before you open the pull request.

## What happens next

The maintainer reviews every pull request, merges it and puts the site live. Your contribution is
shared under the [MIT license](LICENSE). Everyone here follows the
[code of conduct](CODE_OF_CONDUCT.md).
