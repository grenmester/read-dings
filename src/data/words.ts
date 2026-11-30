// Common everyday English words, written for this project (no third-party list).
// Used for per-lesson typing practice. Keep entries 2-8 letters, A-Z only, no duplicates.
const RAW = `
a about above across act add after again age ago agree air all almost alone along also always
am among and angry animal answer any apple area arm army around art as ask at aunt away
baby back bad bag bake ball band bank bar base basket bath be beach bean bear beat bed bee
been before begin behind bell best better big bike bird bit black blue board boat body bone
book born both bottle box boy brave bread break bright bring brown build bus busy but buy by
cab cake call calm came camp can candy cap car card care carry case cat catch cave chair
chance change cheap check cheese chest chick child city class clean clear climb clock close
cloud coat cold color come cook cool corn cost could count cover cow crab crazy cream cry cup
cut dad dance dark date day dead deal dear deep desk dig dinner dish do doctor dog doll door
down draw dream dress drink drive drop dry duck during dust each ear early earth easy eat
edge egg eight either else empty end enjoy enough even ever every exact exam except exit
extra eye face fact fair fall family fan far farm fast fat father fear feed feel feet few
field fill find fine finger fire first fish fit five fix flag flat floor flower fly fog food
foot for forest forget fork form four fox free fresh friend frog from front fruit full fun
funny game garden gate gave get gift girl give glad glass go goat gold good grab grand grass
gray great green grow guess gym had hair half hall hand happy hard has hat have he head hear
heart heat heavy hello help her here hero hide high hill him his hit hold hole home honey hope
horse hot hour house how huge human hungry hunt hurry hurt ice idea if ill in inch ink inside
into iron is island it its jacket jam jar jazz jeans jelly jet job jog join joke journey joy
judge juice jump jungle junk just keep kept kettle key kick kid kind king kiss kit kitchen
kite kitten knee knife knock know lab lady lake lamp land large last late laugh lazy lead
leaf learn left leg lemon less let letter lie life lift light like line lion lip list listen
little live long look lose lost lot loud love low luck lucky lunch mad made mail main make man
many map march mark market match may maybe meal mean meat meet melt milk mind mine minute
miss mix mom money monkey month moon more morning most mother move much mud music must my
name near neck need nest never new news next nice night nine no noise none noon nose not note
nothing now number nut oak ocean of off offer office often oil old on once one only open or
orange other our out oven over own pack page paint pair pan paper park part party pass past
path pay peace pen pencil people pet phone piano pick picnic pie piece pig pilot pink pizza
place plan plane plant plate play please pocket point pond pool poor pop power press pretty
prize pull pup puppy push put quack quad quart queen quest queue quick quiet quilt quit
quite quiz quota quote rabbit race rain raise ran read ready real red relax rest rice rich
ride right ring river road rock roll roof room root rope rose round rule run sad safe said
sail salt same sand save saw say school sea seat see seed sell send seven shade shake shape
share sharp she sheep shelf shell shine ship shirt shoe shop short shout show shut sick side
sign silly simple sing sister sit six size skate ski skip sky sleep slow small smart smell
smile snack snake snow so soap sock soft some son song soon sorry sound soup south space
speak speed spell spend spin spoon spot spring square squad squid stand star start stay step
stick still stone stop store storm story street strong study sugar summer sun sunny sure
sweet swim table tail take talk tall taste taxi tea teach team tell ten tent test than thank
that the their them then there they thick thin thing think third this three throw tidy tie
tiger time tiny tired to today toe together told tomato too took tooth top touch tour town
toy track train tree trip truck true trust try tub turn twin two ugly uncle under unique
until up upon upset us use useful usual vacation valley van vase very view village visit
voice vote wait wake walk wall want warm wash watch water wave way we wear weather week well
went west wet whale what wheel when where which while white who whole why wide wild will win
wind window wing winter wise wish with wolf woman wood word work world worry would write
wrong yard yarn yawn year yell yellow yes yet you young your yummy zebra zero zigzag zip
zone zoo zoom equal squeak liquid aqua request equip quake quail squash quill box fox six
wax tax mix fix next exit extra relax taxi oxen boxer mixer jazzy fuzzy dizzy lazy cozy pizza
buzz fizz maze size prize froze zipper amaze blaze breeze freeze gaze haze puzzle sneeze
`

export const WORDS: readonly string[] = [
  ...new Set(
    RAW.trim()
      .split(/\s+/)
      .filter((w) => w.length >= 2 && w.length <= 8)
      .map((w) => w.toUpperCase()),
  ),
]
