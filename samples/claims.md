# Sample claim pairs

Paste a Claim A / Claim B pair into the app (http://localhost:3000) to see the
element-by-element comparison. Each pair below was run against the live stack
via `POST /compare`; the scores shown are the actual confirmed output, not
estimates.

## 1. Wireless mouse vs. cordless mouse (moderate overlap)

**Claim A**
```
A wireless mouse comprising a housing; an optical sensor configured to detect surface movement; a battery compartment
```

**Claim B**
```
A cordless computer mouse having a body; an optical sensor for tracking movement across a surface; a rechargeable power cell
```

Confirmed results:

| Claim A element | Best match in Claim B | Score |
|---|---|---|
| A wireless mouse comprising a housing | A cordless computer mouse having a body | 0.7070 |
| an optical sensor configured to detect surface movement | an optical sensor for tracking movement across a surface | 0.9103 |
| a battery compartment | a rechargeable power cell | 0.5236 |

## 2. Flashlight vs. torch (high overlap / near paraphrase)

**Claim A**
```
A rechargeable flashlight comprising a housing; a light-emitting diode configured to emit visible light; a rechargeable battery pack; a push-button switch for toggling illumination
```

**Claim B**
```
A portable rechargeable torch having a body; an LED configured to produce visible light; a rechargeable battery; a push-button switch to turn the light on and off
```

Confirmed results:

| Claim A element | Best match in Claim B | Score |
|---|---|---|
| A rechargeable flashlight comprising a housing | a rechargeable battery | 0.6511 |
| a light-emitting diode configured to emit visible light | an LED configured to produce visible light | 0.6803 |
| a rechargeable battery pack | a rechargeable battery | 0.8389 |
| a push-button switch for toggling illumination | a push-button switch to turn the light on and off | 0.7522 |

## 3. Mouse vs. coffee maker (low overlap / unrelated domains)

**Claim A**
```
A wireless mouse comprising a housing; an optical sensor configured to detect surface movement; a battery compartment
```

**Claim B**
```
A coffee maker comprising a water reservoir; a heating element configured to boil water; a removable filter basket
```

Confirmed results:

| Claim A element | Best match in Claim B | Score |
|---|---|---|
| A wireless mouse comprising a housing | A coffee maker comprising a water reservoir | 0.1681 |
| an optical sensor configured to detect surface movement | a removable filter basket | 0.1137 |
| a battery compartment | A coffee maker comprising a water reservoir | 0.2533 |
