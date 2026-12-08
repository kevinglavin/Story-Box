/* The response definitions come from the verified FYiT core wireframe manifest. */
(() => {
  'use strict';
  const sourceFields = [
    {"name": "Challenge", "storageKey": "Challenge", "type": "textarea", "maxLength": 500, "label": "Current Challenge", "prompt": "Current Challenge", "itemNumber": null},
    {"name": "Useful", "storageKey": "Useful", "type": "textarea", "maxLength": 500, "label": "How can we be of use?", "prompt": "How can we be of use?", "itemNumber": null},
    {"name": "rm_1_name", "storageKey": "rm_1_name", "type": "text", "maxLength": 80, "label": "Role Model Name", "prompt": "Who did you admire when you were growing up?", "itemNumber": 1},
    {"name": "rm_1_describe", "storageKey": "rm_1_describe", "type": "textarea", "maxLength": 650, "label": "Description Please describe this person to me", "prompt": "Description Please describe this person to me", "itemNumber": 1},
    {"name": "rm_1_adjective_1", "storageKey": "rm_1_adjective_1", "type": "text", "maxLength": 75, "label": "Adjective 1", "prompt": "What adjectives or descriptive phrases describe what you most admired about this individual?", "itemNumber": 1},
    {"name": "rm_1_adjective_2", "storageKey": "rm_1_adjective_2", "type": "text", "maxLength": 75, "label": "Adjective 2", "prompt": "What adjectives or descriptive phrases describe what you most admired about this individual?", "itemNumber": 1},
    {"name": "rm_1_adjective_3", "storageKey": "rm_1_adjective_3", "type": "text", "maxLength": 75, "label": "Adjective 3", "prompt": "What adjectives or descriptive phrases describe what you most admired about this individual?", "itemNumber": 1},
    {"name": "rm_1_advice", "storageKey": "rm_1_advice", "type": "textarea", "maxLength": 175, "label": "Advice from role model", "prompt": "Advice from role model", "itemNumber": 1},
    {"name": "rm_2_name", "storageKey": "rm_2_name", "type": "text", "maxLength": 80, "label": "Role Model Name", "prompt": "Who did you admire when you were growing up?", "itemNumber": 2},
    {"name": "rm_2_describe", "storageKey": "rm_2_describe", "type": "textarea", "maxLength": 650, "label": "Description Please describe this person to me", "prompt": "Description Please describe this person to me", "itemNumber": 2},
    {"name": "rm_2_adjective_1", "storageKey": "rm_2_adjective_1", "type": "text", "maxLength": 75, "label": "Adjective 1", "prompt": "What adjectives or descriptive phrases describe what you most admired about this individual?", "itemNumber": 2},
    {"name": "rm_2_adjective_2", "storageKey": "rm_2_adjective_2", "type": "text", "maxLength": 75, "label": "Adjective 2", "prompt": "What adjectives or descriptive phrases describe what you most admired about this individual?", "itemNumber": 2},
    {"name": "rm_2_adjective_3", "storageKey": "rm_2_adjective_3", "type": "text", "maxLength": 75, "label": "Adjective 3", "prompt": "What adjectives or descriptive phrases describe what you most admired about this individual?", "itemNumber": 2},
    {"name": "rm_2_advice", "storageKey": "rm_2_advice", "type": "textarea", "maxLength": 175, "label": "Advice from role model", "prompt": "Advice from role model", "itemNumber": 2},
    {"name": "rm_3_name", "storageKey": "rm_3_name", "type": "text", "maxLength": 80, "label": "Role Model Name", "prompt": "Who did you admire when you were growing up?", "itemNumber": 3},
    {"name": "rm_3_describe", "storageKey": "rm_3_describe", "type": "textarea", "maxLength": 650, "label": "Description Please describe this person to me", "prompt": "Description Please describe this person to me", "itemNumber": 3},
    {"name": "rm_3_adjective_1", "storageKey": "rm_3_adjective_1", "type": "text", "maxLength": 75, "label": "Adjective 1", "prompt": "What adjectives or descriptive phrases describe what you most admired about this individual?", "itemNumber": 3},
    {"name": "rm_3_adjective_2", "storageKey": "rm_3_adjective_2", "type": "text", "maxLength": 75, "label": "Adjective 2", "prompt": "What adjectives or descriptive phrases describe what you most admired about this individual?", "itemNumber": 3},
    {"name": "rm_3_adjective_3", "storageKey": "rm_3_adjective_3", "type": "text", "maxLength": 75, "label": "Adjective 3", "prompt": "What adjectives or descriptive phrases describe what you most admired about this individual?", "itemNumber": 3},
    {"name": "rm_3_advice", "storageKey": "rm_3_advice", "type": "textarea", "maxLength": 175, "label": "Advice from role model", "prompt": "Advice from role model", "itemNumber": 3},
    {"name": "tv_1_name", "storageKey": "tv_1_name", "type": "text", "maxLength": 80, "label": "Name/Title", "prompt": "What are your current favorite TV Shows, Magazines, YouTube Channels, Podcasts etc.?", "itemNumber": 1},
    {"name": "tv_1_describe", "storageKey": "tv_1_describe", "type": "textarea", "maxLength": 700, "label": "Description Describe what is happening, what are people doing, what is it about?", "prompt": "Description Describe what is happening, what are people doing, what is it about?", "itemNumber": 1},
    {"name": "tv_1_verb_1", "storageKey": "tv_1_verb_1", "type": "text", "maxLength": 40, "label": "Verb 1", "prompt": "What three verbs or verb-like phrases best explain what people are doing or what is happening?", "itemNumber": 1},
    {"name": "tv_1_verb_2", "storageKey": "tv_1_verb_2", "type": "text", "maxLength": 40, "label": "Verb 2", "prompt": "What three verbs or verb-like phrases best explain what people are doing or what is happening?", "itemNumber": 1},
    {"name": "tv_1_verb_3", "storageKey": "tv_1_verb_3", "type": "text", "maxLength": 40, "label": "Verb 3", "prompt": "What three verbs or verb-like phrases best explain what people are doing or what is happening?", "itemNumber": 1},
    {"name": "tv_2_name", "storageKey": "tv_2_name", "type": "text", "maxLength": 80, "label": "Name/Title", "prompt": "What are your current favorite TV Shows, Magazines, YouTube Channels, Podcasts etc.?", "itemNumber": 2},
    {"name": "tv_2_describe", "storageKey": "tv_2_describe", "type": "textarea", "maxLength": 700, "label": "Description Describe what is happening, what are people doing, what is it about?", "prompt": "Description Describe what is happening, what are people doing, what is it about?", "itemNumber": 2},
    {"name": "tv_2_verb_1", "storageKey": "tv_2_verb_1", "type": "text", "maxLength": 40, "label": "Verb 1", "prompt": "What three verbs or verb-like phrases best explain what people are doing or what is happening?", "itemNumber": 2},
    {"name": "tv_2_verb_2", "storageKey": "tv_2_verb_2", "type": "text", "maxLength": 40, "label": "Verb 2", "prompt": "What three verbs or verb-like phrases best explain what people are doing or what is happening?", "itemNumber": 2},
    {"name": "tv_2_verb_3", "storageKey": "tv_2_verb_3", "type": "text", "maxLength": 40, "label": "Verb 3", "prompt": "What three verbs or verb-like phrases best explain what people are doing or what is happening?", "itemNumber": 2},
    {"name": "tv_3_name", "storageKey": "tv_3_name", "type": "text", "maxLength": 80, "label": "Name/Title", "prompt": "What are your current favorite TV Shows, Magazines, YouTube Channels, Podcasts etc.?", "itemNumber": 3},
    {"name": "tv_3_describe", "storageKey": "tv_3_describe", "type": "textarea", "maxLength": 700, "label": "Description Describe what is happening, what are people doing, what is it about?", "prompt": "Description Describe what is happening, what are people doing, what is it about?", "itemNumber": 3},
    {"name": "tv_3_verb_1", "storageKey": "tv_3_verb_1", "type": "text", "maxLength": 40, "label": "Verb 1", "prompt": "What three verbs or verb-like phrases best explain what people are doing or what is happening?", "itemNumber": 3},
    {"name": "tv_3_verb_2", "storageKey": "tv_3_verb_2", "type": "text", "maxLength": 40, "label": "Verb 2", "prompt": "What three verbs or verb-like phrases best explain what people are doing or what is happening?", "itemNumber": 3},
    {"name": "tv_3_verb_3", "storageKey": "tv_3_verb_3", "type": "text", "maxLength": 40, "label": "Verb 3", "prompt": "What three verbs or verb-like phrases best explain what people are doing or what is happening?", "itemNumber": 3},
    {"name": "fav_story_title", "storageKey": "fav_story_title", "type": "text", "maxLength": 80, "label": "Title", "prompt": "Title", "itemNumber": null},
    {"name": "fav_story_character", "storageKey": "fav_story_character", "type": "text", "maxLength": 80, "label": "With which Character did you most identify?", "prompt": "With which Character did you most identify?", "itemNumber": null},
    {"name": "fav_story_preferred_title", "storageKey": "fav_story_preferred_title", "type": "text", "maxLength": 80, "label": "Preferred Title If you could rename the story, what would you call it?", "prompt": "Preferred Title If you could rename the story, what would you call it?", "itemNumber": null},
    {"name": "fav_story_plot", "storageKey": "fav_story_plot", "type": "textarea", "maxLength": 700, "label": "Plot Summary Use 4-5 sentences so we don’t miss any important details, and tell us how the story ends", "prompt": "Plot Summary Use 4-5 sentences so we don’t miss any important details, and tell us how the story ends", "itemNumber": null},
    {"name": "fav_saying", "storageKey": "fav_saying", "type": "textarea", "maxLength": 200, "label": "Favorite Saying", "prompt": "Favorite Saying", "itemNumber": null},
    {"name": "fav_saying_describe", "storageKey": "fav_saying_describe", "type": "textarea", "maxLength": 300, "label": "What does this saying mean to you?", "prompt": "What does this saying mean to you?", "itemNumber": null},
    {"name": "em_1_describe", "storageKey": "em_1_describe", "type": "textarea", "maxLength": 700, "label": "What happened?", "prompt": "What happened?", "itemNumber": 1},
    {"name": "em_1_title", "storageKey": "em_1_title", "type": "text", "maxLength": 200, "label": "Give this memory a headline", "prompt": "Give this memory a headline", "itemNumber": 1},
    {"name": "em_1_feeling", "storageKey": "em_1_feeling", "type": "text", "maxLength": 100, "label": "Feeling", "prompt": "Feeling", "itemNumber": 1},
    {"name": "em_1_Feeling_Category", "storageKey": "em_1_Feeling_Category", "type": "radio-group", "maxLength": null, "options": ["Negative", "Positive"], "label": "Feeling Category", "prompt": "Feeling Category", "itemNumber": 1},
    {"name": "em_1_Opposite_feeling", "storageKey": "em_1_Opposite_feeling", "type": "text", "maxLength": 100, "label": "Opposite feeling", "prompt": "Opposite feeling", "itemNumber": 1},
    {"name": "em_2_describe", "storageKey": "em_2_describe", "type": "textarea", "maxLength": 700, "label": "What happened?", "prompt": "What happened?", "itemNumber": 2},
    {"name": "em_2_title", "storageKey": "em_2_title", "type": "text", "maxLength": 200, "label": "Give this memory a headline", "prompt": "Give this memory a headline", "itemNumber": 2},
    {"name": "em_2_feeling", "storageKey": "em_2_feeling", "type": "text", "maxLength": 100, "label": "Feeling", "prompt": "Feeling", "itemNumber": 2},
    {"name": "em_2_Feeling_Category", "storageKey": "em_2_Feeling_Category", "type": "radio-group", "maxLength": null, "options": ["Negative", "Positive"], "label": "Feeling Category", "prompt": "Feeling Category", "itemNumber": 2},
    {"name": "em_2_Opposite_feeling", "storageKey": "em_2_Opposite_feeling", "type": "text", "maxLength": 100, "label": "Opposite feeling", "prompt": "Opposite feeling", "itemNumber": 2},
    {"name": "em_3_describe", "storageKey": "em_3_describe", "type": "textarea", "maxLength": 700, "label": "What happened?", "prompt": "What happened?", "itemNumber": 3},
    {"name": "em_3_title", "storageKey": "em_3_title", "type": "text", "maxLength": 200, "label": "Give this memory a headline", "prompt": "Give this memory a headline", "itemNumber": 3},
    {"name": "em_3_feeling", "storageKey": "em_3_feeling", "type": "text", "maxLength": 100, "label": "Feeling", "prompt": "Feeling", "itemNumber": 3},
    {"name": "em_3_Feeling_Category", "storageKey": "em_3_Feeling_Category", "type": "radio-group", "maxLength": null, "options": ["Negative", "Positive"], "label": "Feeling Category", "prompt": "Feeling Category", "itemNumber": 3},
    {"name": "em_3_Opposite_feeling", "storageKey": "em_3_Opposite_feeling", "type": "text", "maxLength": 100, "label": "Opposite feeling", "prompt": "Opposite feeling", "itemNumber": 3},
    {"name": "One_Sentence_Mission", "storageKey": "One_Sentence_Mission", "type": "textarea", "maxLength": 200, "label": "One Sentence Mission Statement", "prompt": "One Sentence Mission Statement", "itemNumber": null},
    {"name": "goal", "storageKey": "goal", "type": "textarea", "maxLength": 400, "label": "Goal What do you want to achieve?", "prompt": "Goal What do you want to achieve?", "itemNumber": null},
    {"name": "Action", "storageKey": "action", "type": "textarea", "maxLength": 200, "label": "Action One action to achieve your goal", "prompt": "Action One action to achieve your goal", "itemNumber": null},
    {"name": "Next_Step", "storageKey": "next_step", "type": "textarea", "maxLength": 200, "label": "Next Step The next step to engage in action", "prompt": "Next Step The next step to engage in action", "itemNumber": null},
    {"name": "Completion_Date", "storageKey": "Completion_Date", "type": "date", "maxLength": null, "label": "Completion Date", "prompt": "Completion Date", "itemNumber": null},
    {"name": "How_Useful", "storageKey": "How_Useful", "type": "textarea", "maxLength": 600, "label": "Your response", "prompt": "How has this process been of use to you as you are facing this challenge?", "itemNumber": null},
    {"name": "Additional_Notes", "storageKey": "Additional_Notes", "type": "textarea", "maxLength": 3000, "label": "Additional Notes Any other thoughts or feedback", "prompt": "Additional Notes Any other thoughts or feedback", "itemNumber": null}
  ];
  const pages = [
    {"id": "current-concern", "title": "How can this be useful to you?", "shortTitle": "How can this be useful to you?", "stage": "start", "kind": "editable", "fieldNames": ["Challenge", "Useful"]},
    {"id": "role-model-1", "title": "Role model 1", "shortTitle": "Role model 1", "stage": "role-models", "kind": "editable", "fieldNames": ["rm_1_name", "rm_1_describe", "rm_1_adjective_1", "rm_1_adjective_2", "rm_1_adjective_3", "rm_1_advice"]},
    {"id": "role-model-2", "title": "Role model 2", "shortTitle": "Role model 2", "stage": "role-models", "kind": "editable", "fieldNames": ["rm_2_name", "rm_2_describe", "rm_2_adjective_1", "rm_2_adjective_2", "rm_2_adjective_3", "rm_2_advice"]},
    {"id": "role-model-3", "title": "Role model 3", "shortTitle": "Role model 3", "stage": "role-models", "kind": "editable", "fieldNames": ["rm_3_name", "rm_3_describe", "rm_3_adjective_1", "rm_3_adjective_2", "rm_3_adjective_3", "rm_3_advice"]},
    {"id": "role-model-reflection", "title": "Role Model Reflection", "shortTitle": "Reflections", "stage": "role-models", "kind": "read-only-insight", "optionalReview": true, "displayDataKeys": ["rm_1_name", "rm_2_name", "rm_3_name", "rm_1_adjective_1", "rm_1_adjective_2", "rm_1_adjective_3", "rm_2_adjective_1", "rm_2_adjective_2", "rm_2_adjective_3", "rm_3_adjective_1", "rm_3_adjective_2", "rm_3_adjective_3"]},
    {"id": "media-1", "title": "Favorite media 1", "shortTitle": "Favorite media 1", "stage": "media", "kind": "editable", "fieldNames": ["tv_1_name", "tv_1_describe", "tv_1_verb_1", "tv_1_verb_2", "tv_1_verb_3"]},
    {"id": "media-2", "title": "Favorite media 2", "shortTitle": "Favorite media 2", "stage": "media", "kind": "editable", "fieldNames": ["tv_2_name", "tv_2_describe", "tv_2_verb_1", "tv_2_verb_2", "tv_2_verb_3"]},
    {"id": "media-3", "title": "Favorite media 3", "shortTitle": "Favorite media 3", "stage": "media", "kind": "editable", "fieldNames": ["tv_3_name", "tv_3_describe", "tv_3_verb_1", "tv_3_verb_2", "tv_3_verb_3"]},
    {"id": "media-insight", "title": "Q2. Media", "shortTitle": "Media insight", "stage": "media", "kind": "read-only-insight", "optionalReview": true, "displayDataKeys": ["tv_1_name", "tv_2_name", "tv_3_name", "tv_1_verb_1", "tv_1_verb_2", "tv_1_verb_3", "tv_2_verb_1", "tv_2_verb_2", "tv_2_verb_3", "tv_3_verb_1", "tv_3_verb_2", "tv_3_verb_3"]},
    {"id": "favorite-story", "title": "Favorite Story", "shortTitle": "Favorite Story", "stage": "story", "kind": "editable", "fieldNames": ["fav_story_title", "fav_story_character", "fav_story_preferred_title", "fav_story_plot"]},
    {"id": "story-insight", "title": "Q3. Story", "shortTitle": "Story insight", "stage": "story", "kind": "read-only-insight", "optionalReview": true, "displayDataKeys": ["fav_story_title", "fav_story_character", "fav_story_preferred_title"]},
    {"id": "favorite-saying", "title": "Favorite Saying", "shortTitle": "Favorite Saying", "stage": "saying", "kind": "editable", "fieldNames": ["fav_saying", "fav_saying_describe"]},
    {"id": "saying-insight", "title": "Q4. Saying", "shortTitle": "Saying insight", "stage": "saying", "kind": "read-only-insight", "optionalReview": true, "displayDataKeys": ["fav_saying", "fav_saying_describe"]},
    {"id": "memory-1", "title": "Early recollection 1", "shortTitle": "Early recollection 1", "stage": "memories", "kind": "editable", "fieldNames": ["em_1_describe", "em_1_title", "em_1_feeling", "em_1_Feeling_Category", "em_1_Opposite_feeling"]},
    {"id": "memory-2", "title": "Early recollection 2", "shortTitle": "Early recollection 2", "stage": "memories", "kind": "editable", "fieldNames": ["em_2_describe", "em_2_title", "em_2_feeling", "em_2_Feeling_Category", "em_2_Opposite_feeling"]},
    {"id": "memory-3", "title": "Early recollection 3", "shortTitle": "Early recollection 3", "stage": "memories", "kind": "editable", "fieldNames": ["em_3_describe", "em_3_title", "em_3_feeling", "em_3_Feeling_Category", "em_3_Opposite_feeling"]},
    {"id": "memories-insight", "title": "Q5. Memories", "shortTitle": "Memories insight", "stage": "memories", "kind": "read-only-insight", "optionalReview": true, "displayDataKeys": ["em_1_title", "em_1_feeling", "em_1_Opposite_feeling", "em_2_title", "em_2_feeling", "em_2_Opposite_feeling", "em_3_title", "em_3_feeling", "em_3_Opposite_feeling"]},
    {"id": "revisited-reflection", "title": "Return to your reflections", "shortTitle": "Revisit reflections", "stage": "next", "kind": "editable-reuse", "fieldNames": ["rm_1_advice", "rm_2_advice", "rm_3_advice"], "displayDataKeys": ["Challenge", "em_1_title", "em_1_describe", "em_1_feeling", "em_1_Opposite_feeling", "em_2_title", "em_2_describe", "em_2_feeling", "em_2_Opposite_feeling", "em_3_title", "em_3_describe", "em_3_feeling", "em_3_Opposite_feeling", "rm_1_name", "rm_2_name", "rm_3_name", "rm_1_adjective_1", "rm_1_adjective_2", "rm_1_adjective_3", "rm_2_adjective_1", "rm_2_adjective_2", "rm_2_adjective_3", "rm_3_adjective_1", "rm_3_adjective_2", "rm_3_adjective_3"]},
    {"id": "success-formula", "title": "Success Formula", "shortTitle": "Success Formula", "stage": "next", "kind": "computed-review", "computedDisplays": [{"label": "I will be most happy and successful when I am / I am able to be:", "dataKeys": ["rm_1_adjective_1", "rm_1_adjective_2", "rm_1_adjective_3", "rm_2_adjective_1", "rm_2_adjective_2", "rm_2_adjective_3", "rm_3_adjective_1", "rm_3_adjective_2", "rm_3_adjective_3"]}, {"label": "In places where people engage in activities such as:", "dataKeys": ["tv_1_verb_1", "tv_1_verb_2", "tv_1_verb_3", "tv_2_verb_1", "tv_2_verb_2", "tv_2_verb_3", "tv_3_verb_1", "tv_3_verb_2", "tv_3_verb_3"]}, {"label": "To get to where I want to go, I need to listen to this advice:", "dataKeys": ["rm_1_advice", "rm_2_advice", "rm_3_advice"]}], "displayDataKeys": ["rm_1_adjective_1", "rm_1_adjective_2", "rm_1_adjective_3", "rm_2_adjective_1", "rm_2_adjective_2", "rm_2_adjective_3", "rm_3_adjective_1", "rm_3_adjective_2", "rm_3_adjective_3", "tv_1_verb_1", "tv_1_verb_2", "tv_1_verb_3", "tv_2_verb_1", "tv_2_verb_2", "tv_2_verb_3", "tv_3_verb_1", "tv_3_verb_2", "tv_3_verb_3", "rm_1_advice", "rm_2_advice", "rm_3_advice"]},
    {"id": "next-plan", "title": "What will you do next?", "shortTitle": "Plan", "stage": "next", "kind": "editable", "fieldNames": ["One_Sentence_Mission", "goal", "Action", "Next_Step", "Completion_Date"]},
    {"id": "your-feedback", "title": "How Was This Process of Use?", "shortTitle": "Your feedback", "stage": "next", "kind": "editable", "fieldNames": ["How_Useful", "Additional_Notes"], "displayDataKeys": ["Useful", "Challenge"]},
    {"id": "report-options", "title": "Your Career Story report", "shortTitle": "Report options", "stage": "report", "kind": "report"}
  ];
  const stages = [
    {"id": "start", "short": "Start here", "label": "Current concern"},
    {"id": "role-models", "short": "Q1", "label": "Role models"},
    {"id": "media", "short": "Q2", "label": "Favorite media"},
    {"id": "story", "short": "Q3", "label": "Favorite story"},
    {"id": "saying", "short": "Q4", "label": "Favorite saying"},
    {"id": "memories", "short": "Q5", "label": "Early recollections"},
    {"id": "next", "short": "What next?", "label": "Reflection and plan"},
    {"id": "report", "short": "Your report", "label": "Print and PDF"}
  ];
  const forward = ["current-concern", "role-model-1", "role-model-2", "role-model-3", "media-1", "media-2", "media-3", "favorite-story", "favorite-saying", "memory-1", "memory-2", "memory-3", "revisited-reflection", "success-formula", "next-plan", "your-feedback", "report-options"];
  const fields = new Map(sourceFields.map(field => [field.name, field]));
  const byId = new Map(pages.map(page => [page.id, page]));
  const chapterIds = ['role-models', 'media', 'story', 'saying', 'memories'];
  const collections = {
    'field-notes': ['Your field collection', 'leaf'],
    'record-sleeve': ['Your record collection', 'record'],
    'trail-atlas': ['Your trail markers', 'trail'],
    'sunday-edition': ['Your Sunday edition', 'section'],
    'lunar-observatory': ['Your constellation', 'star'],
    'pocket-theatre': ['Your playbill', 'ticket'],
    'tide-pool': ['Your tide pool', 'shell'],
    'signal-lab': ['Your frequencies', 'signal']
  };
  const questions = {
    start: 'How can this be useful to you?',
    'role-models': 'Who did you admire when you were growing up?',
    media: 'What are your favorite shows, magazines, channels or podcasts?',
    story: 'What is your favorite story?',
    saying: 'What is your favorite saying?',
    memories: 'What do you remember from early in your life?'
  };
  const reviewPrompts = {
    'role-models': 'Which qualities stand out across the people you chose?',
    media: 'What activities recur in the media you enjoy?',
    story: 'Which part of this story speaks to your current situation?',
    saying: 'When might these words be useful to you?',
    memories: 'What connections do you notice between these early memories?'
  };
  const entryLabels = {
    Challenge: 'Your current challenge', Useful: 'How can we be of use?',
    fav_story_title: 'Story title', fav_story_character: 'Which character do you identify with?',
    fav_story_preferred_title: 'If you renamed this story, what would you call it?',
    fav_story_plot: 'Describe the plot in four or five sentences, including how it ends.',
    fav_saying: 'Your favorite saying', One_Sentence_Mission: 'Your mission in one sentence',
    goal: 'What do you want to achieve?', Action: 'One action to achieve your goal',
    Next_Step: 'Your next step', Completion_Date: 'When will you take that step?',
    How_Useful: 'How has this process helped with your current challenge?',
    Additional_Notes: 'Additional thoughts or feedback'
  };
  const markPaths = {
    leaf: '<path d="M6 24C3 14 11 6 24 4c0 12-4 19-15 19M6 27l13-16M13 20v-6m1 4 6-1"/>',
    record: '<circle cx="16" cy="16" r="12"/><circle cx="16" cy="16" r="4"/><path d="M7 15a9 9 0 0 1 7-8m4 18a9 9 0 0 0 7-8"/>',
    trail: '<path d="M2 25l9-17 6 10 4-7 9 14zM8.5 12.5l2.5 2 2-2M16 21l3 2 4-3"/>',
    section: '<path d="M5 5h20v20c0 3 4 3 4 0V10h-4M5 5v20c0 2 2 3 4 3h18M9 10h12M9 14h4v5H9zm7 0h5m-5 4h5M9 23h12"/>',
    star: '<path d="M16 2l3.2 9.8L29 15l-9.8 3.2L16 29l-3.2-10.8L3 15l9.8-3.2z"/>',
    ticket: '<path d="M3 9l21-5 3 9a3 3 0 0 0 1 6l1 4-22 5-1-5a3 3 0 0 0-1-6zM21 9l.5 2m1 3 .5 2m1 3 .5 2M9 13l8-2m-6 7 7-2"/>',
    shell: '<path d="M16 27C9 27 2 19 2 13c0-3 2-5 5-5 1-3 4-5 7-3 2-4 6-3 7 0 4-1 7 2 7 5 3 1 3 4 2 7-2 5-8 11-14 10zM16 26 7 10m9 16L14 7m2 19 5-19m-5 19 11-14"/>',
    signal: '<path d="M3 17h3l2-8 3 16 4-21 3 24 3-16 2 8 3-5h3"/>'
  };

  function escapeText(value) {
    return String(value ?? '').replace(/[&<>"']/g, ch => ({
      '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
    })[ch]);
  }
  function labelFor(field) {
    if (entryLabels[field.name]) return entryLabels[field.name];
    if (/rm_\d+_name$/.test(field.name)) return 'Their name';
    if (/rm_\d+_describe$/.test(field.name)) return 'Describe this person';
    if (/rm_\d+_advice$/.test(field.name)) return 'What advice might they give you?';
    if (/tv_\d+_name$/.test(field.name)) return 'Name or title';
    if (/tv_\d+_describe$/.test(field.name)) return 'What happens in it?';
    return field.label;
  }
  function control(text, action, target='', className='') {
    return '<button type="button" data-core-action="'+action+'" data-target="'+escapeText(target)+'" class="'+className+'">'+escapeText(text)+'</button>';
  }
  function namesForStage(id) {
    return [...new Set(pages.filter(page=>page.stage===id).flatMap(page=>page.fieldNames || []))];
  }
  const stageNames = new Map(stages.map(stage=>[stage.id, namesForStage(stage.id)]));
  const icon = kind => '<svg aria-hidden="true" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5">'+markPaths[kind]+'</svg>';
  const arrangements = {
    leaf: [53,34,56,32,46], record: [49,45,40,35,30],
    trail:[64,54,44,58,27], section:[37,53,37,53,37],
    star:[53,26,58,37,60], ticket:[53,44,36,44,53],
    shell:[50,35,58,33,51], signal:[53,37,59,32,49]
  };
  function chapterBackdrop(kind,levels) {
    const line=levels.map((y,index)=>(index?'L':'M')+(10+index*20)+' '+y).join(' ');
    const ornaments={
      leaf:'<path d="M3 89H97M5 12h20m-20 3h13m49 71h27M94 79v4m-5-3v3m-5-4v4m-5-3v3"/>',
      record:'<path d="M3 82l93-13v19l-93 8zM5 84l87-12"/>',
      trail:'<path d="M-2 27q17 24 30-1t34 2 40-13M-2 35q17 24 30-1t34 2 40-13M-2 75q17-27 36-2t31-6 39 15M-2 83q17-27 36-2t31-6 39 15"/>',
      section:'<path d="M1 8h98M1 11h98M1 89h98M1 92h98m-78-73v60m20-60v60m20-60v60m20-60v60"/>',
      star:'<ellipse cx="51" cy="47" rx="44" ry="34"/><ellipse cx="51" cy="47" rx="29" ry="43"/><path d="M51 1v6m0 85v6M1 47h4m90 0h4"/>',
      ticket:'<path d="M1 9q50 39 98 0M1 83q51-13 98 0" stroke-dasharray="1.2 1.6"/>',
      shell:'<path d="M0 22q20 32 38 0t40-6 27 0M0 16q20 32 38 0t40-6 27 0M-5 75q18-14 46 0t45-3 24 4"/>',
      signal:'<path d="M2 13h96M2 88h96M10 18v5m10-5v3m10-5v7m10-5v3m10-5v7m10-5v3m10-5v7m10-5v3m10-5v7"/>'
    };
    const dotted=kind==='trail'?' stroke-dasharray="2 1.8"':'';
    const connection=['star','trail','signal','leaf'].includes(kind)?'<path class="fj-route-line" d="'+line+'"'+dotted+'/>':'';
    return '<svg class="fj-scene-lines" aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none"><g>'+ornaments[kind]+'</g>'+connection+'</svg>';
  }

  function mount({screen, concept, showCover, answers = new Map(), showRoleModel}) {
    const visits = [];
    const controller = new AbortController();
    const [collectionTitle, glyph] = collections[concept.id] || ['Your chapters', 'leaf'];
    let current = {view:'cover'};
    const get = name => answers.get(fields.get(name)?.storageKey || name) || '';
    const filled = names => names.filter(name=>get(name).trim()).length;
    const chapterBegun = id => filled(stageNames.get(id))>0;

    function chapterArt(activeStage) {
      const started = chapterIds.filter(chapterBegun).length;
      const levels=arrangements[glyph];
      const links=chapterIds.map((id,i)=>{
        const stage=stages.find(item=>item.id===id);
        const target=pages.find(page=>page.stage===id).id;
        const begun=chapterBegun(id);
        const label='Open '+stage.label+', question '+(i+1)+(begun?', started':', unstarted');
        return '<li style="--x:'+(10+i*20)+'%;--y:'+levels[i]+'%" class="'+(begun?'has-entry ':'')+(id===activeStage?'here':'')+'">'+
          '<button type="button" class="fj-topic-mark" data-core-action="open" data-target="'+target+'" aria-label="'+escapeText(label)+'" title="'+escapeText(stage.label)+'">'+
          icon(glyph)+'<small>Q'+(i+1)+'</small></button></li>';
      }).join('');
      return '<figure class="fj-collection fj-'+glyph+'"><figcaption>'+escapeText(collectionTitle)+'<span>'+started+' of 5 topics started</span></figcaption>'+
        '<div class="fj-scene">'+chapterBackdrop(glyph,levels)+'<ol aria-label="Open a topic">'+links+'</ol></div></figure>';
    }
    function topbar() {
      return '<nav class="fj-bar" aria-label="Workbook navigation">'+control('‹  Back','back')+control('Journey','journey')+'</nav>';
    }
    function place(body, kind) {
      screen.innerHTML='<div class="fj-core '+kind+'" data-view="'+escapeText(current.view)+'" data-page-id="'+escapeText(current.id || current.stage || current.view)+'">'+topbar()+body+'</div>';
      screen.scrollTop=0;
      screen.firstElementChild.scrollTop=0;
      const heading=screen.querySelector('h1');
      if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true});}
    }
    const eyebrow = text => '<p class="fj-kicker">'+escapeText(text)+'</p>';
    const heading = text => '<h1>'+escapeText(text)+'</h1>';
    const subtitle = text => '<p class="fj-subtitle">'+escapeText(text)+'</p>';
    const primary = (text,action,target) => control(text,action,target,'fj-primary');
    function viewEntry(key,label) {
      const value=get(key);
      return value.trim()?'<dl class="fj-entry"><dt>'+escapeText(label)+'</dt><dd>'+escapeText(value)+'</dd></dl>':'';
    }

    function renderField(field,page) {
      const name=field.name;
      let label=labelFor(field);
      if(page.kind==='editable-reuse') label=get('rm_'+field.itemNumber+'_name').trim() || 'Role model '+field.itemNumber;
      const id='fj-'+name;
      const attrs=' id="'+id+'" name="'+name+'" data-source-field="'+name+'"';
      const max=field.maxLength?' maxlength="'+field.maxLength+'"':'';
      const value=escapeText(get(name));
      const prompt = /^(rm_\d+_adjective_1|tv_\d+_verb_1)$/.test(name)?'<p class="fj-prompt" id="'+id+'-hint">'+escapeText(field.prompt)+'</p>':'';
      const desc=prompt?' aria-describedby="'+id+'-hint"':'';
      if(field.type==='radio-group') {
        return '<fieldset class="fj-field"><legend>'+escapeText(label)+'</legend><div class="fj-radio">'+field.options.map((option,i)=>
          '<label for="'+id+i+'"><input type="radio" id="'+id+i+'" name="'+name+'" data-source-field="'+name+'" value="'+escapeText(option)+'" '+(option===get(name)?'checked':'')+'>'+escapeText(option)+'</label>').join('')+'</div></fieldset>';
      }
      let element;
      if(field.type==='textarea'){
        element='<textarea rows="4"'+attrs+max+desc+'>'+value+'</textarea>';
      } else {
        const today=new Date();
        const localDate=[today.getFullYear(),String(today.getMonth()+1).padStart(2,'0'),String(today.getDate()).padStart(2,'0')].join('-');
        element='<input type="'+(field.type==='date'?'date':'text')+'"'+attrs+max+desc+(field.type==='date'?' min="'+localDate+'"':'')+' value="'+value+'">';
      }
      return '<div class="fj-field"><label for="'+id+'">'+escapeText(label)+'</label>'+prompt+element+'</div>';
    }

    function pageText(page) {
      if(page.stage==='start') return 'Begin with the transition that brought you here.';
      if(page.kind==='editable-reuse') return 'Looking back at your early memories, what advice would each role model offer now? You can revise your earlier words here.';
      if(page.id==='next-plan') return 'Bring your reflections together in one practical next step.';
      if(page.id==='your-feedback') return '';
      return questions[page.stage] || '';
    }

    function renderPage(page) {
      if (showRoleModel && /^role-model-[123]$/.test(page.id)) {
        showRoleModel(Number(page.id.slice(-1)), page.fieldNames.map(name => renderField(fields.get(name), page)).join(''));
        return;
      }
      const stage=stages.find(stage=>stage.id===page.stage);
      if(page.kind==='report') {renderReport();return;}
      let body='<main class="fj-content">'+eyebrow(stage.short+' / '+stage.label)+heading(page.title);
      if (page.kind==='editable' && chapterIds.includes(page.stage)) {
        const siblings=pages.filter(item=>item.stage===page.stage && item.kind==='editable');
        const previous=siblings.slice(0,siblings.indexOf(page)).filter(item=>filled(item.fieldNames)>0);
        if (previous.length) {
          body+='<div class="fj-keepsakes">'+previous.map(item=>{
            const title=get(item.fieldNames[0]).trim() || item.shortTitle;
            return '<button type="button" data-core-action="open" data-target="'+item.id+'" aria-label="Review '+escapeText(item.title)+'">'+icon(glyph)+'<span>'+escapeText(title)+'</span></button>';
          }).join('')+'</div>';
        }
      }
      if(page.optionalReview) {
        body+=subtitle(reviewPrompts[page.stage]);
        const entries=(page.displayDataKeys||[]).map(name=>viewEntry(name,fields.get(name)?labelFor(fields.get(name)):name)).join('');
        body+=entries || subtitle('Your responses to this section appear here as you write.');
        body+=primary('Return to journey','journey');
      } else if(page.kind==='computed-review') {
        for(const group of page.computedDisplays) {
          const values=group.dataKeys.map(get).filter(value=>value.trim());
          body+='<section class="fj-extract"><h2>'+escapeText(group.label.replace(/:$/,''))+'</h2><p>'+escapeText(values.length?values.join(' · '):'Your earlier words will appear here.')+'</p></section>';
        }
        body+=primary('Make a plan','continue');
      } else {
        if(pageText(page))body+=subtitle(pageText(page));
        if(page.kind==='editable-reuse')body+=viewEntry('Challenge','Your current challenge');
        if(page.id==='your-feedback')body+=viewEntry('Useful','What you hoped to gain');
        body+='<form autocomplete="off" class="fj-entries">'+page.fieldNames.map(name=>renderField(fields.get(name),page)).join('')+
          '<footer>'+primary(page.stage==='report'?'Preview report':'Continue','continue')+'</footer></form>';
      }
      place(body+'</main>','writing');
    }

    function renderJourney() {
      const rows=stages.map(stage=>{
        const stagePages=pages.filter(page=>page.stage===stage.id);
        const names=stageNames.get(stage.id);
        const count=filled(names);
        const note=names.length?(count?count+' of '+names.length+' entries':'Open chapter'):'Preview your report';
        return '<details class="fj-chapter"><summary><small>'+escapeText(stage.short)+'</small><strong>'+escapeText(stage.label)+'</strong><span>'+note+'</span></summary><div>'+
          stagePages.map(page=>control((page.shortTitle || page.title)+(page.optionalReview?' (optional)':''),'open',page.id,'fj-link')).join('')+'</div></details>';
      }).join('');
      place('<main class="fj-content">'+eyebrow(concept.name)+heading('Your journey')+chapterArt('')+
        primary('Begin at sign-in','start')+'<div class="fj-list">'+rows+'</div>'+control('Return to the cover','cover','','fj-link')+'</main>','journey');
    }

    function nextPage(id) {return byId.get(forward[forward.indexOf(id)+1]);}
    function advance() {
      const page=byId.get(current.id);
      if(!page)return;
      const next=nextPage(page.id);
      if(!next)return;
      if(next.stage!==page.stage && chapterIds.includes(page.stage) && chapterBegun(page.stage)){
        turn({view:'milestone',stage:page.stage,next:next.id});
      }else{
        turn({view:'page',id:next.id});
      }
    }
    function renderMilestone() {
      const stage=stages.find(item=>item.id===current.stage);
      const names=stageNames.get(stage.id);
      const count=filled(names);
      const firstName = names.find(name=>get(name).trim());
      const next=byId.get(current.next);
      const review=pages.find(page=>page.stage===stage.id && page.optionalReview);
      let body='<main class="fj-content">'+eyebrow(stage.short+' / '+stage.label)+heading(stage.label)+chapterArt(stage.id)+subtitle(count+' of '+names.length+' entries in this chapter.');
      if(firstName)body+='<blockquote class="fj-souvenir"><span>'+escapeText(labelFor(fields.get(firstName)))+'</span>'+escapeText(get(firstName).trim())+'</blockquote>';
      body+=primary('Continue to '+(next.shortTitle || next.title),'open',next.id);
      if(review)body+=control('Reflect on this section','open',review.id,'fj-link');
      place(body+'</main>','milestone');
    }

    function renderReport() {
      const total=filled(sourceFields.map(field=>field.name));
      let body='<main class="fj-content">'+eyebrow('Your report')+heading('Your career story')+chapterArt('')+subtitle('Review how your words come together, from your first question through your next step.');
      body+='<p class="fj-stat">'+total+' of '+sourceFields.length+' entries filled</p>'+primary('Preview print layout','preview')+control('Revisit an entry','journey','','fj-link')+'</main>';
      place(body,'report');
    }
    function renderPrintPreview() {
      let body='<main class="fj-content">'+eyebrow('Print preview')+heading('Your career story');
      let count=0;
      const printed=new Set();
      for(const page of pages){
        const names=(page.fieldNames||[]).filter(name=>!printed.has(name)&&get(name).trim());
        if(!names.length)continue;
        body+='<section class="fj-print-block"><h2>'+escapeText(page.title)+'</h2>'+names.map(name=>viewEntry(name,labelFor(fields.get(name)))).join('')+'</section>';
        names.forEach(name=>printed.add(name));
        count+=names.length;
      }
      if(!count)body+=subtitle('Write a fictional entry in any chapter to see it here.');
      body+=control('Return to report','open','report-options','fj-link');
      place(body+'</main>','report');
    }
    function renderStart() {
      place('<main class="fj-content">'+eyebrow('Finding Yourself in Transition')+heading('Welcome to your workbook')+subtitle('In FYiT, a sign-in code opens your workbook. In this preview, go straight to the first question.')+primary('Start preview','open','current-concern')+'</main>','start');
    }
    function render(){
      if(current.view==='cover'){showCover();return;}
      if(current.view==='journey'){renderJourney();return;}
      if(current.view==='start'){renderStart();return;}
      if(current.view==='milestone'){renderMilestone();return;}
      if(current.view==='preview'){renderPrintPreview();return;}
      const page=byId.get(current.id);
      if(page)renderPage(page);
    }
    function turn(target){
      if(target.view==='page' && !byId.has(target.id))return;
      if(current.view!==target.view || current.id!==target.id || current.stage!==target.stage)visits.push(current);
      current=target;
      render();
    }
    screen.addEventListener('input',event=>{
      const control=event.target;
      const field=fields.get(control.dataset.sourceField);
      if(!field)return;
      const value=control.value;
      if(value.trim())answers.set(field.storageKey,value);
      else answers.delete(field.storageKey);
    },{signal:controller.signal});
    screen.addEventListener('submit',event=>event.preventDefault(),{signal:controller.signal});
    screen.addEventListener('click',event=>{
      const button=event.target.closest('[data-core-action]');
      if(!button || !screen.contains(button))return;
      const action=button.dataset.coreAction;
      if(action==='back'){current=visits.pop() || {view:'cover'};render();return;}
      if(action==='continue'){advance();return;}
      if(action==='open'){turn({view:'page',id:button.dataset.target});return;}
      turn({view:action});
    },{signal:controller.signal});
    return Object.freeze({
      write:()=>turn({view:'page',id:'role-model-1'}),
      journey:()=>turn({view:'journey'}),
      start:()=>turn({view:'start'}),
      open:id=>turn({view:'page',id}),
      destroy:()=>{controller.abort();answers.clear();visits.length=0;},
      fieldNames:Object.freeze(sourceFields.map(field=>field.name)),
      pageIds:Object.freeze(pages.map(page=>page.id))
    });
  }

  window.mountFYITCore=mount;
  // The journey studies share the audited response fields and page order.
  window.FYiTCoreStudy = Object.freeze({pages, field: name => fields.get(name), labelFor});
})();
