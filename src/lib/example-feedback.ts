// Real feedback from the app on a painted Be'lakor (src/assets/belakor.jpg),
// shown on the start page as an example of what an answer looks like.
export const exampleFeedback = {
  overallScore: 8,
  summary:
    "This is a striking Daemon Prince/Be'lakor-style centrepiece with a bold, well-controlled warm-versus-cool scheme: blue-grey skin and wing set against glowing lava-red rocks and a lovely blue-to-purple flame sword. The smooth gradients on the wings and blade show strong blending skills, and the colour story ties the whole model together. The main gains now are in sharper contrast at focal points and tightening up the fine metallic and detail work.",
  areas: [
    {
      tip: "Push the gradient one step further at the wing tips with a final glaze of the lightest tone so the edges glow slightly against the darker roots near the bones.",
      area: "Blending",
      score: 9,
      comment:
        "The wing membranes transition beautifully from blue-violet to deep red, and the sword's flame shifts smoothly from cyan to purple with no visible banding. The split of one cool wing and one warm wing is a clever, deliberate choice.",
    },
    {
      tip: "Glaze a thinned dark blue-purple into the deepest recesses under the pecs, ribs and thighs to deepen the shadows and add volume through stronger value contrast.",
      area: "Shading",
      score: 7,
      comment:
        "The skin musculature reads well, with clear recesses around the abs and chest, and the rocks have convincing dark crevices. Some areas of the torso and legs sit at a similar mid-tone, which flattens the form a little at viewing distance.",
    },
    {
      tip: "Try a focused OSL pass: stipple or glaze the lava orange onto the lower-facing surfaces of legs and chest, and add a cold, near-white highlight on the face, horns and shoulder tops to make the head the clear focal point.",
      area: "Highlights",
      score: 7,
      comment:
        "The warm orange reflected light on the skin and the lava glow on the rocks sell the object source lighting idea nicely. The skin highlights on top of the shoulders and face could be brighter to draw the eye to the head.",
    },
    {
      tip: "Give the chains a dark wash then a fine edge highlight of bright silver on the top links only, and pick out the skulls with a bone drybrush so they separate from the metal.",
      area: "Details",
      score: 7,
      comment:
        "The glowing chaos star on the chest and the bone-toned claws and horns are nicely done, and the chains are neatly painted throughout. The many hanging skulls and chains read as a uniform dark metal and get a bit lost.",
    },
    {
      tip: "Add a tiny dot of yellow or near-white in the very hottest centres of the lava cracks to increase the sense of heat and luminosity.",
      area: "Basing",
      score: 8,
      comment:
        "The stepped lava rock base is dramatic, with the hot cracks echoing the red wing and the blue tint on the left tying in the sword. The black rim and dark ground frame it cleanly.",
    },
  ],
  nextSteps: [
    "Increase value contrast at the focal point (face, horns, chest) with brighter final highlights and deeper recess glazes.",
    "Commit further to the lava object source lighting on the lower body and underside of the wings.",
    "Separate small details like chains and skulls with targeted edge highlights and contrasting tones.",
  ],
  model: "example",
};
