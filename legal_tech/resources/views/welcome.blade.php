<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <link href="{{ asset('css/app.css') }}" rel="stylesheet">
        <title>{{ config('app.name') }}</title>
    </head>
    <body>
        <div id="page_background">
            <div id="title_content">
                <h1>
                    Lorem ipsum dolor sit amet consectetur adipiscing elit quod irure anim quis nihil ducimus?
                </h1>
            </div>
        </div>
            <div id="choice_content">
                <h2> Sed ut perspiciatis unde omnis iste natus error sit? </h2>
            </div>
            <div class="button_dark">Yes!</div>
            <div class="button_light">Naur!</div>
    </body>
</html>
