"""Named post-pack additions; intentionally outside render job fingerprints."""

def run_post_pack(manifest, output):
    from level_select import attach_level_select
    attach_level_select(manifest, output)
