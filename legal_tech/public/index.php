<!DOCTYPE html>
<html lang="nl">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <link href="css/base.css" rel="stylesheet">
    <link href="css/app.css" rel="stylesheet">
    <link href="css/buttons.css" rel="stylesheet">
    <title>E-formulier</title>
</head>
<body>
<div id="page_background">
    <div id="title_content">
        <h1>
            Mag de opdrachtgever dit onderdeel laten aanpassen en
            doorontwikkelen door een andere partij, en wat moet hij
            daarvoor regelen?
        </h1>
    </div>
</div>

<div id="choice_content" aria-live="polite">
    <h2>&nbsp;</h2>
    <p id="choice_hint" hidden></p>
    <div id="result_content" hidden></div>
</div>

<div id="choice_actions">
    <div class="button_dark">Ja</div>
    <div class="button_light">Nee</div>
</div>

<ol id="answer_path" hidden></ol>
<div id="back_button" hidden>Vorige vraag</div>
<div id="restart_button" hidden>Opnieuw beginnen</div>

<p id="disclaimer">
    Deze uitkomst is een eerste indicatie op basis van je antwoorden en geen juridisch advies.
</p>

<script src="js/questions.js"></script>
<script src="js/tool.js"></script>
<script>
    tool.init();
</script>
