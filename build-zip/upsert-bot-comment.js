// Shared by the github-script steps in build-zip/action.yml.
// Upserts a bot comment identified by an HTML marker: updates the existing
// bot comment containing the marker, or creates a new one. Paginates through
// all comments so the marker is found even past the first 100.
module.exports = async function upsertBotComment(github, context, marker, body) {
  let existing = null;
  let page = 1;

  for (;;) {
    const { data: comments } = await github.rest.issues.listComments({
      owner: context.repo.owner,
      repo: context.repo.repo,
      issue_number: context.issue.number,
      per_page: 100,
      page,
    });

    existing = comments.find(
      (c) => c.user.type === 'Bot' && c.body && c.body.includes(marker)
    );

    if (existing || comments.length < 100) {
      break;
    }

    page++;
  }

  if (existing) {
    await github.rest.issues.updateComment({
      owner: context.repo.owner,
      repo: context.repo.repo,
      comment_id: existing.id,
      body,
    });
  } else {
    await github.rest.issues.createComment({
      owner: context.repo.owner,
      repo: context.repo.repo,
      issue_number: context.issue.number,
      body,
    });
  }
};
