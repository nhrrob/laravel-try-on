<?php

return [

    /*
    | The garment photo works best on a plain white or light background. With
    | this on, near-white pixels around the garment are made see-through in
    | the browser, so the person's photo shows through. Set to false for
    | photos that are already cut out (a PNG with a transparent background).
    */
    'remove_background' => true,

    // How light a pixel must be (0–255, each of red, green and blue) to count as background.
    'background_threshold' => 235,

    // The person's photo is scaled down to at most this many pixels on its long side.
    'max_photo_size' => 1600,
];
