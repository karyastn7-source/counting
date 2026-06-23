const BROKER =
"wss://broker.hivemq.com:8884/mqtt";

const CONNECTION_TOPIC =
"data/1122334455/CONNECTION/8883";

const SYNC_REQUEST_TOPIC =
"cmd/1122334455/REQ/SYNC/8883";

const SYNC_COUNTING_TOPIC =
"data/1122334455/SYNC/COUNTING/8883";

const TOPICS = {

LINE1:"data/1122334455/CT/LINE1/8883",
LINE2:"data/1122334455/CT/LINE2/8883",
LINE3:"data/1122334455/CT/LINE3/8883",
LINE4:"data/1122334455/CT/LINE4/8883",
LINE5:"data/1122334455/CT/LINE5/8883",
LINE6:"data/1122334455/CT/LINE6/8883",
LINE7:"data/1122334455/CT/LINE7/8883",
LINE8:"data/1122334455/CT/LINE8/8883"

};

const lineData = {
LINE1:0,
LINE2:0,
LINE3:0,
LINE4:0,
LINE5:0,
LINE6:0,
LINE7:0,
LINE8:0

};

let lastConnectionUpdate = Date.now();

const client = mqtt.connect(BROKER);

client.on("connect",()=>{

console.log("MQTT Connected");

client.subscribe(CONNECTION_TOPIC);
client.subscribe(SYNC_COUNTING_TOPIC);

Object.values(TOPICS).forEach(topic=>{

    client.subscribe(topic);

});

// Minta data sinkronisasi saat halaman dibuka

setTimeout(()=>{

    client.publish(
        SYNC_REQUEST_TOPIC,
        JSON.stringify({
            type:"set_var",
            payload:{
                status:"1"
            }
        })
    );

    console.log("SYNC REQUEST SENT");

},1000);

});

client.on("message",(topic,message)=>{

try{

    const payload =
        JSON.parse(message.toString());

    // HEARTBEAT DEVICE

    if(topic === CONNECTION_TOPIC){

        lastConnectionUpdate =
            Date.now();

        document.getElementById(
            "deviceStatus"
        ).innerHTML =
            "ONLINE";

        document.getElementById(
            "deviceStatus"
        ).className =
            "online-indicator";

        return;

    }

    // DATA SYNC
    // status = "1|2|3|4|5|6|7|8"

    if(topic === SYNC_COUNTING_TOPIC){

        const data =
            String(payload.status)
            .split("|");

        if(data.length >= 8){

            for(let i=1;i<=8;i++){

                const value =
                    Number(data[i-1]) || 0;

                lineData["LINE"+i] =
                    value;

                const el =
                    document.getElementById(
                        "LINE"+i
                    );

                if(el){

                    el.innerHTML =
                        value.toLocaleString();

                }

            }

            updateTotal();

            console.log(
                "SYNC RECEIVED",
                data
            );

        }

        return;

    }

    // UPDATE REALTIME PER LINE

    const count =
        Number(payload.status);

    let line = null;

    Object.keys(TOPICS).forEach(key=>{

        if(topic === TOPICS[key]){

            line = key;

        }

    });

    if(!line) return;

    lineData[line] = count;

    document.getElementById(
        line
    ).innerHTML =
        count.toLocaleString();

    const timeElement =
        document.getElementById(
            line + "_TIME"
        );

    if(timeElement){

        timeElement.innerHTML =
            payload._terminalTime || "-";

    }

    updateTotal();

}
catch(err){

    console.log(
        "MQTT ERROR:",
        err
    );

}

});

function updateTotal(){

let total = 0;

Object.values(lineData).forEach(v=>{

    total += v;

});

document.getElementById(
    "TOTAL"
).innerHTML =
    total.toLocaleString();

}

setInterval(()=>{

const diff =
    Date.now() -
    lastConnectionUpdate;

if(diff > 15000){

    document.getElementById(
        "deviceStatus"
    ).innerHTML =
        "OFFLINE";

    document.getElementById(
        "deviceStatus"
    ).className =
        "offline-indicator";

}

},1000);

function updateClock(){

document.getElementById(
    "clock"
).innerHTML =
    new Date().toLocaleString(
        "id-ID"
    );

}

setInterval(
updateClock,
1000
);

updateClock();
